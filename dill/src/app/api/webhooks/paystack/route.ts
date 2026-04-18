import { NextRequest, NextResponse } from 'next/server';
import { verifyWebhookSignature } from '@/lib/paystack';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  const signature = req.headers.get('x-paystack-signature') ?? '';
  const body = await req.text();

  if (!verifyWebhookSignature(body, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  let event: { event: string; data: Record<string, unknown> };
  try {
    event = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  if (event.event === 'charge.success') {
    const data = event.data;
    const reference = data.reference as string;
    const amountKobo = data.amount as number;
    const amount = amountKobo / 100;
    const currency = (data.currency as string) ?? 'NGN';

    try {
      // Find payment by reference
      const payment = await db.payment.findFirst({
        where: { paystackRef: reference },
        include: { customer: true, user: true },
      });

      if (payment && payment.status !== 'PAID') {
        await db.$transaction(async (tx) => {
          // Update payment status
          await tx.payment.update({
            where: { id: payment.id },
            data: {
              status: 'PAID',
              paidAt: new Date(),
              webhookPayload: data as any,
            },
          });

          // Create income transaction
          await tx.transaction.create({
            data: {
              userId: payment.userId,
              customerId: payment.customerId,
              amount,
              currency,
              type: 'DEBT_PAID',
              status: 'COMPLETED',
              note: `Payment via Paystack - ${reference}`,
              paystackRef: reference,
            },
          });

          // Update customer debt
          if (payment.customerId) {
            await tx.customer.update({
              where: { id: payment.customerId },
              data: {
                totalOwed: { decrement: Math.min(amount, payment.amount) },
                totalPaid: { increment: amount },
              },
            });
          }

          // Log activity
          await tx.activityLog.create({
            data: {
              userId: payment.userId,
              action: 'payment_received',
              metadata: { reference, amount, currency, customerId: payment.customerId },
            },
          });
        });
      }
    } catch (err) {
      console.error('[Paystack Webhook] Error processing charge.success:', err);
    }
  }

  return NextResponse.json({ received: true });
}

// Paystack sends OPTIONS before POST
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, x-paystack-signature',
    },
  });
}
