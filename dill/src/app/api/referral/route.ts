import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';

// GET /api/referral — get referral stats and link
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { referralCode: true },
  });

  if (!user) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });

  const referralCount = await db.user.count({
    where: { referredBy: session.user.id },
  });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://dill.app';
  const referralLink = `${appUrl}/register?ref=${user.referralCode}`;

  return NextResponse.json({
    success: true,
    data: {
      referralCode: user.referralCode,
      referralLink,
      referralCount,
      proUnlockAt: 3,
      unlocked: referralCount >= 3,
    },
  });
}

// POST /api/referral — track share activity
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const { channel } = await req.json();

  await db.activityLog.create({
    data: {
      userId: session.user.id,
      action: 'share_referral',
      metadata: { channel: channel ?? 'unknown' },
    },
  });

  return NextResponse.json({ success: true });
}
