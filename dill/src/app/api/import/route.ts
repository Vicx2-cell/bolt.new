import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { importSchema } from '@/lib/validations';
import { parseTransaction, isLikelyBankAlert } from '@/lib/parser';

// POST /api/import — parse SMS/email text, return suggestion (no auto-save)
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = importSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0]?.message }, { status: 400 });
    }

    const { sourceType, rawContent } = parsed.data;

    if (!isLikelyBankAlert(rawContent)) {
      return NextResponse.json({
        success: true,
        data: { parsed: null, message: 'Could not detect a bank transaction in this text.' },
      });
    }

    const parsedTx = parseTransaction(rawContent);

    // Save to import sources for audit trail
    const source = await db.importSource.create({
      data: {
        userId: session.user.id,
        sourceType: sourceType as any,
        rawContent,
        parsedAmount: parsedTx?.amount ?? null,
        parsedSender: parsedTx?.sender ?? null,
        parsedType: parsedTx?.type ?? null,
        parsedDate: parsedTx?.date ?? null,
        status: 'PENDING',
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        sourceId: source.id,
        parsed: parsedTx,
      },
    });
  } catch (err) {
    console.error('[POST /api/import]', err);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}

// PATCH /api/import — user approves or rejects parsed transaction
export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const { sourceId, action, amount, currency, type, note } = body;

  if (!sourceId || !action) {
    return NextResponse.json({ success: false, error: 'Missing sourceId or action' }, { status: 400 });
  }

  const source = await db.importSource.findFirst({
    where: { id: sourceId, userId: session.user.id },
  });

  if (!source) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });

  if (action === 'approve') {
    const txAmount = amount ?? source.parsedAmount;
    if (!txAmount || txAmount <= 0) {
      return NextResponse.json({ success: false, error: 'Invalid amount' }, { status: 400 });
    }

    const transaction = await db.$transaction(async (tx) => {
      const t = await tx.transaction.create({
        data: {
          userId: session.user.id,
          amount: txAmount,
          currency: currency ?? 'NGN',
          type: (type ?? (source.parsedType === 'credit' ? 'INCOME' : 'EXPENSE')) as any,
          note: note ?? `Imported from ${source.sourceType}`,
          importedFrom: source.sourceType.toLowerCase(),
          rawSource: source.rawContent,
        },
        include: { customer: true },
      });

      await tx.importSource.update({
        where: { id: sourceId },
        data: { status: 'APPROVED', reviewedAt: new Date() },
      });

      return t;
    });

    return NextResponse.json({ success: true, data: transaction });
  }

  if (action === 'reject') {
    await db.importSource.update({
      where: { id: sourceId },
      data: { status: 'REJECTED', reviewedAt: new Date() },
    });
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ success: false, error: 'Unknown action' }, { status: 400 });
}
