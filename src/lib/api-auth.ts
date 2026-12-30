import { NextResponse } from 'next/server';
import { getCurrentUser, type PermissionKey } from '@/lib/auth';

export type ApiUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

export type ApiGuardResult =
  | { user: ApiUser; response: null }
  | { user: null; response: NextResponse };

/**
 * Server-side guard for API routes. Returns the current user (with
 * permissions resolved from the DB) or a ready-to-return error response.
 */
export async function requireApiUser(): Promise<ApiGuardResult> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }
  return { user, response: null };
}

export async function requireApiPermission(
  permission: PermissionKey
): Promise<ApiGuardResult> {
  const result = await requireApiUser();
  if (!result.user) return result;

  if (!result.user.permissions.includes(permission)) {
    return {
      user: null,
      response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }),
    };
  }
  return result;
}

export function jsonError(message: string, status = 400): NextResponse {
  return NextResponse.json({ error: message }, { status });
}
