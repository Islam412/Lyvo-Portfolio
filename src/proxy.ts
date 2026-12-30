import { NextResponse, type NextRequest } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { jwtVerify } from 'jose';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

const JWT_SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || 'dev-secret-change-me'
);

const SESSION_COOKIE = 'lyvo_session';

async function isTokenValid(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  try {
    await jwtVerify(token, JWT_SECRET);
    return true;
  } catch {
    return false;
  }
}

/**
 * Proxy (formerly middleware):
 *  - Protects /admin routes server-side (redirects unauthenticated users to
 *    the locale-aware login page).
 *  - Delegates all other routing to next-intl.
 */
export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const segments = pathname.split('/').filter(Boolean);
  const first = segments[0];
  const hasLocale = (routing.locales as readonly string[]).includes(first ?? '');
  const rest = hasLocale ? segments.slice(1) : segments;

  if (rest[0] === 'admin' && rest[1] !== 'login') {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const valid = await isTokenValid(token);
    if (!valid) {
      const locale = hasLocale ? first : routing.defaultLocale;
      const loginUrl = new URL(`/${locale}/admin/login`, request.url);
      if (pathname !== `/${locale}/admin/login`) {
        loginUrl.searchParams.set('next', pathname);
      }
      return NextResponse.redirect(loginUrl);
    }
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: '/((?!api|trpc|_next|_vercel|.*\\..*).*)',
};
