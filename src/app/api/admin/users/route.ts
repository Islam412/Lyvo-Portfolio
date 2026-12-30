import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { hashPassword } from '@/lib/auth';
import { requireApiPermission, jsonError } from '@/lib/api-auth';
import { logActivity, getRequestIp } from '@/lib/activity';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[a-zA-Z0-9_.-]{3,30}$/;

export async function GET() {
  const guard = await requireApiPermission('users:read');
  if (!guard.user) return guard.response;

  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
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

  return NextResponse.json({ users });
}

export async function POST(req: Request) {
  const guard = await requireApiPermission('users:create');
  if (!guard.user) return guard.response;

  let body: {
    username?: string;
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

  const usernameRaw = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
  const username = usernameRaw || null;
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const role = typeof body.role === 'string' ? body.role : 'USER';
  const isActive = body.isActive !== false;

  if (username && !USERNAME_RE.test(username)) {
    return jsonError('Username must be 3-30 characters (letters, numbers, dots, dashes, underscores)');
  }
  if (name.length < 2) return jsonError('Name must be at least 2 characters');
  if (!EMAIL_RE.test(email)) return jsonError('A valid email is required');
  if (password.length < 8) return jsonError('Password must be at least 8 characters');

  const roleRecord = await prisma.role.findUnique({ where: { name: role } });
  if (!roleRecord) return jsonError('Selected role does not exist');

  if (role === 'SUPER_ADMIN' && guard.user.role !== 'SUPER_ADMIN') {
    return jsonError('Only a SUPER_ADMIN can assign the SUPER_ADMIN role', 403);
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return jsonError('Email is already in use', 409);

  if (username) {
    const usernameExists = await prisma.user.findUnique({ where: { username } });
    if (usernameExists) return jsonError('Username is already in use', 409);
  }

  const hashed = await hashPassword(password);
  const created = await prisma.user.create({
    data: { username, name, email, password: hashed, role, isActive },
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

  await logActivity({
    userId: guard.user.id,
    action: 'user.create',
    entity: 'User',
    entityId: created.id,
    details: { email, username, role },
    ipAddress: getRequestIp(req),
  });

  return NextResponse.json({ user: created }, { status: 201 });
}
