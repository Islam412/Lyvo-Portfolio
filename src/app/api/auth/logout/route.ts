import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/db';
import { SESSION_COOKIE } from '@/lib/auth';

/**
 * POST /api/auth/logout
 * Revokes the server-side session and clears the session cookie.
 */
export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (token) {
    try {
      await prisma.session.deleteMany({ where: { token } });
    } catch {
      // Ignore — cookie will still be cleared.
    }
  }

  cookieStore.set(SESSION_COOKIE, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return NextResponse.json({ success: true });
}
