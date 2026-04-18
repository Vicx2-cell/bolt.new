import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { transactionSchema } from '@/lib/validations';
import { startOfDay, endOfDay, startOfWeek } from '@/lib/utils';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = req.nextUrl;
  const type = searchParams.get('type');
  const period = searchParams.get('period') ?? 'all';
  const customerId = searchParams.get('customerId');
  const page = parseInt(searchParams.get('page') ?? '1');
  const pageSize = parseInt(searchParams.get('pageSize') ?? '50');

  const where: Record<string, unknown> = { userId: session.user.id };

  if (type && type !== 'all') where.type = type;
  if (customerId) where.customerId = customerId;

  const now = new Date();
  if (period === 'today') {
    where.createdAt = { gte: startOfDay(now), lte: endOfDay(now) };
  } else if (period === 'week') {
    where.createdAt = { gte: startOfWeek(now), lte: endOfDay(now) };
  } else if (period === 'month') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    where.createdAt = { gte: start, lte: endOfDay(now) };
  }

  const [items, total] = await Promise.all([
    db.transaction.findMany({
      where,
      include: { customer: true },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    db.transaction.count({ where }),
  ]);

  return NextResponse.json({
    success: true,
    data: { items, total, page, pageSize, hasMore: total > page * pageSize },
  });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = transactionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0]?.message }, { status: 400 });
    }

    const { amount, currency, type, note, customerId, isOffline, createdAt } = parsed.data;

    const transaction = await db.$transaction(async (tx) => {
      const t = await tx.transaction.create({
        data: {
          userId: session.user.id,
          amount,
          currency: currency || session.user.currency || 'NGN',
          type: type as any,
          note: note || null,
          customerId: customerId || null,
          isOffline,
          createdAt: createdAt ? new Date(createdAt) : undefined,
        },
        include: { customer: true },
      });

      // Update customer debt if applicable
      if (customerId && (type === 'DEBT_CREATED' || type === 'DEBT_PAID')) {
        const delta = type === 'DEBT_CREATED' ? amount : -amount;
        await tx.customer.update({
          where: { id: customerId, userId: session.user.id },
          data: {
            totalOwed: { increment: Math.max(0, delta) },
            totalPaid: { increment: type === 'DEBT_PAID' ? amount : 0 },
          },
        });
      }

      // Log activity
      await tx.activityLog.create({
        data: {
          userId: session.user.id,
          action: 'record_money',
          metadata: { amount, type, currency },
        },
      });

      return t;
    });

    return NextResponse.json({ success: true, data: transaction }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/transactions]', err);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ success: false, error: 'Missing id' }, { status: 400 });

  await db.transaction.deleteMany({ where: { id, userId: session.user.id } });
  return NextResponse.json({ success: true });
}
