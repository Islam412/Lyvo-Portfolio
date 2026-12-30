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

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, context: RouteContext) {
  const guard = await requireApiPermission('roles:read');
  if (!guard.user) return guard.response;

  const { id } = await context.params;
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) return jsonError('Role not found', 404);

  return NextResponse.json({
    role: { ...role, permissions: parsePermissions(role.permissions) },
  });
}

export async function PATCH(req: Request, context: RouteContext) {
  const guard = await requireApiPermission('roles:write');
  if (!guard.user) return guard.response;

  const { id } = await context.params;
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) return jsonError('Role not found', 404);

  let body: { description?: string | null; permissions?: unknown };
  try {
    body = await req.json();
  } catch {
    return jsonError('Invalid request body');
  }

  const data: { description?: string | null; permissions?: string } = {};
  if (body.description !== undefined) {
    data.description =
      typeof body.description === 'string' && body.description.trim()
        ? body.description.trim().slice(0, 300)
        : null;
  }

  if (body.permissions !== undefined) {
    if (role.name === 'SUPER_ADMIN') {
      return jsonError('SUPER_ADMIN permissions are locked to all permissions');
    }
    const canonicalRecords = await prisma.permission.findMany({ select: { name: true } });
    const canonical = new Set(canonicalRecords.map((p) => p.name));
    const permissions = Array.isArray(body.permissions)
      ? Array.from(new Set(body.permissions.filter((p): p is string => typeof p === 'string')))
      : [];
    const unknown = permissions.filter((p) => !canonical.has(p));
    if (unknown.length > 0) {
      return jsonError(`Unknown permissions: ${unknown.join(', ')}`);
    }
    data.permissions = JSON.stringify(permissions);
  }

  if (Object.keys(data).length === 0) {
    return jsonError('No changes provided');
  }

  const updated = await prisma.role.update({ where: { id }, data });

  await logActivity({
    userId: guard.user.id,
    action: 'role.update',
    entity: 'Role',
    entityId: updated.id,
    details: {
      name: updated.name,
      ...(data.description !== undefined ? { description: data.description } : {}),
      ...(data.permissions !== undefined
        ? { permissions: parsePermissions(data.permissions) }
        : {}),
    },
    ipAddress: getRequestIp(req),
  });

  return NextResponse.json({
    role: { ...updated, permissions: parsePermissions(updated.permissions) },
  });
}

export async function DELETE(req: Request, context: RouteContext) {
  const guard = await requireApiPermission('roles:write');
  if (!guard.user) return guard.response;

  const { id } = await context.params;
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) return jsonError('Role not found', 404);

  if (role.isSystem) {
    return jsonError('System roles cannot be deleted');
  }

  const usersCount = await prisma.user.count({ where: { role: role.name } });
  if (usersCount > 0) {
    return jsonError('Cannot delete a role that is still assigned to users');
  }

  await prisma.role.delete({ where: { id } });

  await logActivity({
    userId: guard.user.id,
    action: 'role.delete',
    entity: 'Role',
    entityId: role.id,
    details: { name: role.name },
    ipAddress: getRequestIp(req),
  });

  return NextResponse.json({ success: true });
}
