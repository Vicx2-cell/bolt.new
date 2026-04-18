import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/db";
import { z } from "zod";

const schema = z.object({
  debtorId: z.string(),
  channel: z.enum(["whatsapp", "sms", "manual"]).default("whatsapp"),
  message: z.string().min(1),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  }

  const debtor = await prisma.debtor.findFirst({
    where: { id: parsed.data.debtorId, userId: session.user.id },
  });
  if (!debtor) return NextResponse.json({ error: "Debtor not found" }, { status: 404 });

  const reminder = await prisma.reminder.create({
    data: {
      debtorId: parsed.data.debtorId,
      channel: parsed.data.channel,
      message: parsed.data.message,
    },
  });

  return NextResponse.json(reminder, { status: 201 });
}
