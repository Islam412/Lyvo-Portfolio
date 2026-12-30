import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { SignJWT } from 'jose';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/db';
import {
  JWT_SECRET,
  SESSION_COOKIE,
  COOKIE_OPTIONS,
  ADMIN_ROUTES,
} from '@/lib/auth';
import { logActivity, getRequestIp } from '@/lib/activity';

/**
 * POST /api/auth/login
 * Body: { email, password }
 * Issues an HttpOnly JWT session cookie after validating credentials.
 */
export async function POST(req: Request) {
  let body: { email?: string; username?: string; identifier?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    );
  }

  const { password } = body ?? {};
  const identifier = (body?.identifier ?? body?.username ?? body?.email ?? '').trim();
  const lowered = identifier.toLowerCase();

  if (!identifier || !password) {
    return NextResponse.json(
      { error: 'Email/username and password are required' },
      { status: 400 }
    );
  }

  // 1. Look up user in DB by email OR username (never trust client-supplied roles).
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: lowered }, { username: identifier }, { username: lowered }],
    },
    select: {
      id: true,
      username: true,
      name: true,
      email: true,
      password: true,
      role: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive) {
    return NextResponse.json(
      { error: 'Invalid credentials' },
      { status: 401 }
    );
  }

  // 2. Verify password.
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  // 3. Sign JWT session (permissions resolved from role, not client).
  // `jti` guarantees a unique token even for rapid consecutive logins.
  const token = await new SignJWT({
    userId: user.id,
    username: user.username,
    email: user.email,
    name: user.name,
    role: user.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setJti(crypto.randomUUID())
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_SECRET);

  // 4. Persist a server-side session record (enables server validation/revocation).
  const expiresAt = new Date(Date.now() + COOKIE_OPTIONS.maxAge * 1000);
  await prisma.session.create({
    data: { userId: user.id, token, expiresAt },
  });

  // 5. Set HttpOnly cookie.
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, COOKIE_OPTIONS);

  await logActivity({
    userId: user.id,
    action: 'auth.login',
    entity: 'User',
    entityId: user.id,
    details: { email: user.email },
    ipAddress: getRequestIp(req),
  });

  return NextResponse.json({ success: true, redirect: ADMIN_ROUTES.dashboard });
}
