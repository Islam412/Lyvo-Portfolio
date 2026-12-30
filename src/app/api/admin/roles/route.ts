import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { requireApiPermission, jsonError } from '@/lib/api-auth';
import { logActivity, getRequestIp } from '@/lib/activity';

function parsePermissions(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed.filter((p) => typeof p === 'string') : [];
  } catch {
    return [];
  }
}

async function getCanonicalPermissionNames(): Promise<Set<string>> {
  const all = await prisma.permission.findMany({ select: { name: true } });
  return new Set(all.map((p) => p.name));
}

export async function GET() {
  const guard = await requireApiPermission('roles:read');
  if (!guard.user) return guard.response;

  const roles = await prisma.role.findMany({
    orderBy: [{ isSystem: 'desc' }, { name: 'asc' }],
  });
  const counts = await prisma.user.groupBy({
    by: ['role'],
    _count: { _all: true },
  });
  const countMap = new Map(counts.map((c) => [c.role, c._count._all]));

  return NextResponse.json({
    roles: roles.map((role) => ({
      ...role,
      permissions: parsePermissions(role.permissions),
      usersCount: countMap.get(role.name) ?? 0,
    })),
  });
}

export async function POST(req: Request) {
  const guard = await requireApiPermission('roles:write');
  if (!guard.user) return guard.response;

  let body: { name?: string; description?: string; permissions?: unknown };
  try {
    body = await req.json();
  } catch {
    return jsonError('Invalid request body');
  }

  const rawName = typeof body.name === 'string' ? body.name.trim() : '';
  const name = rawName.replace(/\s+/g, '_').toUpperCase();
  if (!/^[A-Z][A-Z0-9_]{1,29}$/.test(name)) {
    return jsonError('Role name must be 2-30 characters (letters, numbers, underscore)');
  }

  const existing = await prisma.role.findUnique({ where: { name } });
  if (existing) return jsonError('A role with this name already exists', 409);

  const canonical = await getCanonicalPermissionNames();
  const permissions = Array.isArray(body.permissions)
    ? Array.from(new Set(body.permissions.filter((p): p is string => typeof p === 'string')))
    : [];
  const unknown = permissions.filter((p) => !canonical.has(p));
  if (unknown.length > 0) {
    return jsonError(`Unknown permissions: ${unknown.join(', ')}`);
  }

  const description =
    typeof body.description === 'string' && body.description.trim()
      ? body.description.trim().slice(0, 300)
      : null;

  const role = await prisma.role.create({
    data: {
      name,
      description,
      isSystem: false,
      permissions: JSON.stringify(permissions),
    },
  });

  await logActivity({
    userId: guard.user.id,
    action: 'role.create',
    entity: 'Role',
    entityId: role.id,
    details: { name, permissions },
    ipAddress: getRequestIp(req),
  });

  return NextResponse.json(
    { role: { ...role, permissions, usersCount: 0 } },
    { status: 201 }
  );
}
