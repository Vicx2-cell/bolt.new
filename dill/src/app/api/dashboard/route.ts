import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { startOfDay, endOfDay, startOfWeek } from '@/lib/utils';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const userId = session.user.id;
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);

  const [todayTxs, yesterdayTxs, weekTxs, debtors, user] = await Promise.all([
    db.transaction.findMany({
      where: { userId, createdAt: { gte: startOfDay(now), lte: endOfDay(now) } },
      select: { amount: true, type: true },
    }),
    db.transaction.findMany({
      where: { userId, createdAt: { gte: startOfDay(yesterday), lte: endOfDay(yesterday) } },
      select: { amount: true, type: true },
    }),
    db.transaction.findMany({
      where: { userId, createdAt: { gte: startOfWeek(now), lte: endOfDay(now) }, type: 'INCOME' },
      select: { amount: true },
    }),
    db.customer.findMany({
      where: { userId, totalOwed: { gt: 0 }, isActive: true },
      select: { totalOwed: true },
    }),
    db.user.findUnique({
      where: { id: userId },
      select: { preferences: { select: { currency: true } } },
    }),
  ]);

  const sumIncome = (txs: { amount: number; type: string }[]) =>
    txs.filter((t) => t.type === 'INCOME' || t.type === 'DEBT_PAID').reduce((s, t) => s + t.amount, 0);
  const sumExpense = (txs: { amount: number; type: string }[]) =>
    txs.filter((t) => t.type === 'EXPENSE').reduce((s, t) => s + t.amount, 0);

  const todayIncome = sumIncome(todayTxs);
  const todayExpense = sumExpense(todayTxs);
  const yesterdayIncome = sumIncome(yesterdayTxs);
  const weekIncome = weekTxs.reduce((s, t) => s + t.amount, 0);
  const totalOwed = debtors.reduce((s, d) => s + d.totalOwed, 0);
  const totalDebtors = debtors.length;

  // Simple streak: count consecutive days with transactions
  const recentDays = await db.transaction.groupBy({
    by: ['createdAt'],
    where: { userId, type: 'INCOME', createdAt: { gte: new Date(Date.now() - 30 * 86400_000) } },
    _count: true,
  });

  let streakDays = 0;
  for (let i = 0; i < 30; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toDateString();
    const hasEntry = recentDays.some((r) => new Date(r.createdAt).toDateString() === dateStr);
    if (hasEntry) streakDays++;
    else if (i > 0) break;
  }

  return NextResponse.json({
    success: true,
    data: {
      todayIncome,
      todayExpense,
      yesterdayIncome,
      weekIncome,
      totalOwed,
      totalDebtors,
      streakDays,
      currency: user?.preferences?.currency ?? session.user.currency ?? 'NGN',
    },
  });
}
