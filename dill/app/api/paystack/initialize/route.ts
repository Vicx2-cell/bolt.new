import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { paystack, generateReference } from "@/lib/paystack";
import prisma from "@/lib/db";
import { z } from "zod";

const schema = z.object({
  debtorId: z.string(),
  amount: z.number().positive(),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const debtor = await prisma.debtor.findFirst({
    where: { id: parsed.data.debtorId, userId: session.user.id },
  });
  if (!debtor) return NextResponse.json({ error: "Debtor not found" }, { status: 404 });

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const result = await paystack.initializePayment({
    email: user.email,
    amount: parsed.data.amount * 100,
    reference: generateReference("DILL_DEBT"),
    metadata: {
      debtor_id: debtor.id,
      debtor_name: debtor.name,
      user_id: session.user.id,
    },
    callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/debtors?payment=success`,
  });

  return NextResponse.json(result.data);
}
