import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { paymentLinkSchema } from '@/lib/validations';
import { createPaymentLink, generatePaystackReference } from '@/lib/paystack';
import { PLAN_LIMITS } from '@/types';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const tier = (session.user as any).subscriptionTier ?? 'free';
  if (!PLAN_LIMITS[tier as 'free' | 'pro'].paymentLinks) {
    return NextResponse.json(
      { success: false, error: 'Payment links require Pro plan. Upgrade to continue.' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = paymentLinkSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0]?.message }, { status: 400 });
    }

    const { customerId, amount, currency, description } = parsed.data;

    const customer = await db.customer.findFirst({
      where: { id: customerId, userId: session.user.id },
    });
    if (!customer) {
      return NextResponse.json({ success: false, error: 'Customer not found' }, { status: 404 });
    }

    const paystackRef = generatePaystackReference();

    let paystackLink: string | null = null;
    try {
      const link = await createPaymentLink({
        name: customer.name,
        amount,
        currency,
        description: description ?? `Payment from ${customer.name}`,
      });
      paystackLink = link.link_url;
    } catch (paystackErr) {
      console.warn('Paystack link creation failed (using fallback):', paystackErr);
      paystackLink = `${process.env.NEXT_PUBLIC_APP_URL}/pay/${paystackRef}`;
    }

    const payment = await db.payment.create({
      data: {
        userId: session.user.id,
        customerId,
        amount,
        currency,
        status: 'PENDING',
        paystackRef,
        paystackLink,
      },
      include: { customer: true },
    });

    return NextResponse.json({ success: true, data: payment }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/payments]', err);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const customerId = req.nextUrl.searchParams.get('customerId');
  const where: Record<string, unknown> = { userId: session.user.id };
  if (customerId) where.customerId = customerId;

  const payments = await db.payment.findMany({
    where,
    include: { customer: true },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  return NextResponse.json({ success: true, data: { items: payments } });
}

// PATCH to mark as sent via WhatsApp
export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const { paymentId, action } = body;

  if (!paymentId) return NextResponse.json({ success: false, error: 'Missing paymentId' }, { status: 400 });

  if (action === 'sent_whatsapp') {
    const updated = await db.payment.updateMany({
      where: { id: paymentId, userId: session.user.id },
      data: {
        status: 'SENT',
        sentViaWhatsApp: true,
        reminderCount: { increment: 1 },
        lastReminder: new Date(),
      },
    });

    await db.activityLog.create({
      data: { userId: session.user.id, action: 'send_whatsapp', metadata: { paymentId } },
    });

    return NextResponse.json({ success: true, data: { updated: updated.count } });
  }

  return NextResponse.json({ success: false, error: 'Unknown action' }, { status: 400 });
}
