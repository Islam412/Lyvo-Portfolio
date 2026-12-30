import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getLocale } from 'next-intl/server';
import { jwtVerify, SignJWT } from 'jose';
import prisma from './db';
import bcrypt from 'bcryptjs';

/* ------------------------------------------------------------------ */
/* Configuration                                                        */
/* ------------------------------------------------------------------ */

export const JWT_SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || 'dev-secret-change-me'
);

export const SESSION_COOKIE = 'lyvo_session';
export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 60 * 60 * 24 * 7, // 7 days
} as const;

/* ------------------------------------------------------------------ */
/* Canonical permissions                                                */
/* ------------------------------------------------------------------ */

export type PermissionKey =
  | 'users:create'
  | 'users:read'
  | 'users:update'
  | 'users:delete'
  | 'roles:read'
  | 'roles:write'
  | 'theme:read'
  | 'theme:write'
  | 'settings:read'
  | 'settings:write'
  | 'content:read'
  | 'content:write'
  | 'team:read'
  | 'team:write'
  | 'activity-logs:read';

export const ALL_PERMISSIONS: PermissionKey[] = [
  'users:create',
  'users:read',
  'users:update',
  'users:delete',
  'roles:read',
  'roles:write',
  'theme:read',
  'theme:write',
  'settings:read',
  'settings:write',
  'content:read',
  'content:write',
  'team:read',
  'team:write',
  'activity-logs:read',
];

export const ROLE_PERMISSIONS: Record<string, PermissionKey[]> = {
  SUPER_ADMIN: [...ALL_PERMISSIONS],
  ADMIN: [
    'users:read', 'users:update',
    'roles:read',
    'theme:read', 'theme:write',
    'settings:read', 'settings:write',
    'content:read', 'content:write',
    'team:read', 'team:write',
    'activity-logs:read',
  ],
  EDITOR: [
    'users:read',
    'theme:read',
    'settings:read',
    'content:read', 'content:write',
    'team:read', 'team:write',
  ],
  USER: [],
};

/* ------------------------------------------------------------------ */
/* Password hashing                                                     */
/* ------------------------------------------------------------------ */

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function comparePassword(
  plain: string,
  hashed: string
): Promise<boolean> {
  return bcrypt.compare(plain, hashed);
}

/* ------------------------------------------------------------------ */
/* JWT session helpers                                                  */
/* ------------------------------------------------------------------ */

export type SessionPayload = {
  userId: string;
  username?: string | null;
  email: string;
  name: string;
  role: string;
};

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload, permissions: ROLE_PERMISSIONS[payload.role] ?? [] })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_SECRET);
}

async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, COOKIE_OPTIONS);
}

export async function destroySessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, '', {
    ...COOKIE_OPTIONS,
    maxAge: 0,
    expires: new Date(0),
  });
}

/* ------------------------------------------------------------------ */
/* Public session / current user                                        */
/* ------------------------------------------------------------------ */

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const payload = await verifySession(token);
  if (!payload) return null;

  // Validate the server-side session record (revocation + expiry).
  try {
    const session = await prisma.session.findUnique({ where: { token } });
    if (!session) return null;
    if (session.expiresAt.getTime() <= Date.now()) {
      await prisma.session.deleteMany({ where: { token } });
      return null;
    }
  } catch {
    return null;
  }

  return payload;
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;
  // (username is included in the selected user record below)

  // Always resolve permissions from the DB (role may have changed).
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      username: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  if (!user || !user.isActive) return null;

  const permissions =
    await resolveUserPermissions(user.id, user.role);

  return { ...user, permissions };
}

/* ------------------------------------------------------------------ */
/* Authorization guards                                                */
/* ------------------------------------------------------------------ */

async function adminRedirect(path: '/admin/login' | '/admin/unauthorized'): Promise<never> {
  const locale = await getLocale();
  return redirect(`/${locale}${path}`);
}

export async function requireAuth() {
  const session = await getSession();
  const user = session
    ? await prisma.user.findUnique({
        where: { id: session.userId },
        select: { id: true, isActive: true },
      })
    : null;
  if (!session || !user || !user.isActive) {
    return adminRedirect('/admin/login');
  }
  return session;
}

export async function requireRole(allowedRoles: string[]) {
  const session = await requireAuth();
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { role: true, isActive: true },
  });
  if (!user || !user.isActive) {
    return adminRedirect('/admin/login');
  }
  if (!allowedRoles.includes(user.role)) {
    return adminRedirect('/admin/unauthorized');
  }
  return { ...session, role: user.role };
}

export async function requirePermission(permission: PermissionKey) {
  const session = await requireAuth();
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, role: true, isActive: true },
  });
  if (!user || !user.isActive) {
    return adminRedirect('/admin/login');
  }
  const permissions = await resolveUserPermissions(user.id, user.role);
  if (!permissions.includes(permission)) {
    return adminRedirect('/admin/unauthorized');
  }
  return session;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                              */
/* ------------------------------------------------------------------ */

export function isSuperAdmin(role: string): boolean {
  return role === 'SUPER_ADMIN';
}

export async function resolveUserPermissions(
  userId: string,
  role: string
): Promise<PermissionKey[]> {
  if (role === 'SUPER_ADMIN') {
    return ALL_PERMISSIONS;
  }
  // Prefer DB role record; fall back to built-in mapping.
  try {
    const roleRecord = await prisma.role.findUnique({
      where: { name: role },
    });
    if (roleRecord) {
      return JSON.parse(roleRecord.permissions || '[]') as PermissionKey[];
    }
  } catch {
    // fall through
  }
  return ROLE_PERMISSIONS[role] ?? [];
}

export const ADMIN_ROUTES = {
  login: '/admin/login',
  dashboard: '/admin',
  unauthorized: '/admin/unauthorized',
};
