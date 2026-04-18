import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { customerSchema } from '@/lib/validations';
import { PLAN_LIMITS } from '@/types';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const q = req.nextUrl.searchParams.get('q');
  const debtorsOnly = req.nextUrl.searchParams.get('debtors') === 'true';

  const where: Record<string, unknown> = {
    userId: session.user.id,
    isActive: true,
  };

  if (q) {
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { phone: { contains: q } },
    ];
  }

  if (debtorsOnly) {
    where.totalOwed = { gt: 0 };
  }

  const items = await db.customer.findMany({
    where,
    orderBy: [{ totalOwed: 'desc' }, { name: 'asc' }],
    take: 100,
  });

  return NextResponse.json({ success: true, data: { items, total: items.length } });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = customerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0]?.message }, { status: 400 });
    }

    // Check plan limits
    const tier = (session.user as any).subscriptionTier ?? 'free';
    const limit = PLAN_LIMITS[tier as 'free' | 'pro'].maxCustomers;

    if (isFinite(limit)) {
      const count = await db.customer.count({ where: { userId: session.user.id, isActive: true } });
      if (count >= limit) {
        return NextResponse.json(
          { success: false, error: 'Customer limit reached. Upgrade to Pro.' },
          { status: 403 }
        );
      }
    }

    const customer = await db.customer.create({
      data: {
        userId: session.user.id,
        name: parsed.data.name,
        phone: parsed.data.phone || null,
        email: parsed.data.email || null,
        note: parsed.data.note || null,
      },
    });

    return NextResponse.json({ success: true, data: customer }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/customers]', err);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}
