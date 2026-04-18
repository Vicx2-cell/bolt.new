import { NextRequest, NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/paystack";
import prisma from "@/lib/db";
import type { PaystackWebhookPayload } from "@/types";

export async function POST(req: NextRequest) {
  const signature = req.headers.get("x-paystack-signature") ?? "";
  const rawBody = await req.text();

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const payload: PaystackWebhookPayload = JSON.parse(rawBody);

  if (payload.event === "charge.success") {
    const { reference, amount, metadata } = payload.data;

    const debtorId = (metadata?.debtor_id as string) ?? null;

    if (debtorId) {
      const debtor = await prisma.debtor.findUnique({ where: { id: debtorId } });
      if (debtor) {
        const paidAmount = amount / 100;
        const newAmountPaid = Math.min(Number(debtor.amountPaid) + paidAmount, Number(debtor.amount));
        const newStatus = newAmountPaid >= Number(debtor.amount) ? "paid" : "partial";

        await Promise.all([
          prisma.debtor.update({
            where: { id: debtorId },
            data: { amountPaid: newAmountPaid, status: newStatus },
          }),
          prisma.payment.create({
            data: {
              debtorId,
              amount: paidAmount,
              reference,
              channel: "paystack",
              metadata: payload.data as unknown as Record<string, unknown>,
            },
          }),
        ]);
      }
    }
  }

  return NextResponse.json({ received: true });
}
