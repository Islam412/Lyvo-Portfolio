import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { hashPassword } from '@/lib/auth';
import { requireApiPermission, jsonError } from '@/lib/api-auth';
import { logActivity, getRequestIp } from '@/lib/activity';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[a-zA-Z0-9_.-]{3,30}$/;

const SAFE_SELECT = {
  id: true,
  username: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} as const;

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, context: RouteContext) {
  const guard = await requireApiPermission('users:read');
  if (!guard.user) return guard.response;

  const { id } = await context.params;
  const user = await prisma.user.findUnique({ where: { id }, select: SAFE_SELECT });
  if (!user) return jsonError('User not found', 404);

  return NextResponse.json({ user });
}

export async function PATCH(req: Request, context: RouteContext) {
  const guard = await requireApiPermission('users:update');
  if (!guard.user) return guard.response;

  const { id } = await context.params;
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) return jsonError('User not found', 404);

  if (target.role === 'SUPER_ADMIN' && guard.user.role !== 'SUPER_ADMIN') {
    return jsonError('Only a SUPER_ADMIN can modify a SUPER_ADMIN account', 403);
  }

  let body: {
    username?: string | null;
    name?: string;
    email?: string;
    password?: string;
    role?: string;
    isActive?: boolean;
  };
  try {
    body = await req.json();
  } catch {
    return jsonError('Invalid request body');
  }

  const data: {
    username?: string | null;
    name?: string;
    email?: string;
    password?: string;
    role?: string;
    isActive?: boolean;
  } = {};

  if (body.username !== undefined) {
    const usernameRaw =
      typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
    if (usernameRaw === '') {
      data.username = null;
    } else {
      if (!USERNAME_RE.test(usernameRaw)) {
        return jsonError('Username must be 3-30 characters (letters, numbers, dots, dashes, underscores)');
      }
      if (usernameRaw !== target.username) {
        const usernameExists = await prisma.user.findUnique({ where: { username: usernameRaw } });
        if (usernameExists) return jsonError('Username is already in use', 409);
      }
      data.username = usernameRaw;
    }
  }

  if (body.name !== undefined) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (name.length < 2) return jsonError('Name must be at least 2 characters');
    data.name = name;
  }

  if (body.email !== undefined) {
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!EMAIL_RE.test(email)) return jsonError('A valid email is required');
    if (email !== target.email) {
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) return jsonError('Email is already in use', 409);
    }
    data.email = email;
  }

  if (body.role !== undefined) {
    const role = typeof body.role === 'string' ? body.role : '';
    const roleRecord = await prisma.role.findUnique({ where: { name: role } });
    if (!roleRecord) return jsonError('Selected role does not exist');
    if (role === 'SUPER_ADMIN' && guard.user.role !== 'SUPER_ADMIN') {
      return jsonError('Only a SUPER_ADMIN can assign the SUPER_ADMIN role', 403);
    }
    if (target.id === guard.user.id && role !== target.role) {
      return jsonError('You cannot change your own role');
    }
    data.role = role;
  }

  if (body.isActive !== undefined) {
    const isActive = Boolean(body.isActive);
    if (target.id === guard.user.id && !isActive) {
      return jsonError('You cannot deactivate your own account');
    }
    data.isActive = isActive;
  }

  if (body.password !== undefined && body.password !== '') {
    if (typeof body.password !== 'string' || body.password.length < 8) {
      return jsonError('Password must be at least 8 characters');
    }
    data.password = await hashPassword(body.password);
  }

  if (Object.keys(data).length === 0) {
    return jsonError('No changes provided');
  }

  const updated = await prisma.user.update({
    where: { id },
    data,
    select: SAFE_SELECT,
  });

  const changes: Record<string, unknown> = {};
  if (data.username !== undefined) changes.username = data.username;
  if (data.name !== undefined) changes.name = data.name;
  if (data.email !== undefined) changes.email = data.email;
  if (data.role !== undefined) changes.role = data.role;
  if (data.isActive !== undefined) changes.isActive = data.isActive;
  if (data.password !== undefined) changes.password = 'changed';

  await logActivity({
    userId: guard.user.id,
    action: 'user.update',
    entity: 'User',
    entityId: updated.id,
    details: changes,
    ipAddress: getRequestIp(req),
  });

  return NextResponse.json({ user: updated });
}

export async function DELETE(req: Request, context: RouteContext) {
  const guard = await requireApiPermission('users:delete');
  if (!guard.user) return guard.response;

  const { id } = await context.params;
  const target = await prisma.user.findUnique({ where: { id }, select: SAFE_SELECT });
  if (!target) return jsonError('User not found', 404);

  if (target.id === guard.user.id) {
    return jsonError('You cannot delete your own account');
  }

  if (target.role === 'SUPER_ADMIN') {
    const superAdmins = await prisma.user.count({
      where: { role: 'SUPER_ADMIN', isActive: true },
    });
    if (superAdmins <= 1) {
      return jsonError('Cannot delete the last active SUPER_ADMIN');
    }
  }

  await prisma.user.delete({ where: { id } });

  await logActivity({
    userId: guard.user.id,
    action: 'user.delete',
    entity: 'User',
    entityId: target.id,
    details: { email: target.email, role: target.role },
    ipAddress: getRequestIp(req),
  });

  return NextResponse.json({ success: true });
}
