import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { registerSchema, preferencesSchema } from '@/lib/validations';
import bcrypt from 'bcryptjs';

// POST /api/user — register new user
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0]?.message }, { status: 400 });
    }

    const { name, email, phone, password, currency, language, referralCode } = parsed.data;

    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ success: false, error: 'Email already registered' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    let referredBy: string | undefined;
    if (referralCode) {
      const referrer = await db.user.findUnique({ where: { referralCode } });
      if (referrer) referredBy = referrer.id;
    }

    const user = await db.user.create({
      data: {
        name,
        email,
        phone: phone || null,
        passwordHash,
        referredBy,
        preferences: {
          create: { language: language || 'en', currency: currency || 'NGN' },
        },
      },
      select: { id: true, name: true, email: true, referralCode: true },
    });

    return NextResponse.json({ success: true, data: user }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/user]', err);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}

// PATCH /api/user — update profile / preferences
export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();

    const { name, phone, ...prefs } = body;
    const parsedPrefs = preferencesSchema.safeParse(prefs);

    const updates: Promise<unknown>[] = [];

    if (name || phone) {
      updates.push(db.user.update({
        where: { id: session.user.id },
        data: { name: name || undefined, phone: phone || undefined },
      }));
    }

    if (parsedPrefs.success && Object.keys(parsedPrefs.data).length > 0) {
      updates.push(db.userPreferences.upsert({
        where: { userId: session.user.id },
        update: parsedPrefs.data,
        create: { userId: session.user.id, ...parsedPrefs.data },
      }));
    }

    await Promise.all(updates);

    return NextResponse.json({ success: true, message: 'Updated' });
  } catch (err) {
    console.error('[PATCH /api/user]', err);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}

// GET /api/user — get current user profile
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: { preferences: true },
    omit: { passwordHash: true } as any,
  });

  if (!user) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });

  return NextResponse.json({ success: true, data: user });
}
