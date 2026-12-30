import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { requireApiPermission, jsonError } from '@/lib/api-auth';
import { logActivity, getRequestIp } from '@/lib/activity';

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, context: RouteContext) {
  const guard = await requireApiPermission('settings:write');
  if (!guard.user) return guard.response;

  const { id } = await context.params;
  const setting = await prisma.websiteSetting.findUnique({ where: { id } });
  if (!setting) return jsonError('Setting not found', 404);

  let body: { value?: string; description?: string | null };
  try {
    body = await req.json();
  } catch {
    return jsonError('Invalid request body');
  }

  const data: { value?: string; description?: string | null } = {};
  if (body.value !== undefined) {
    if (typeof body.value !== 'string') return jsonError('Value must be a string');
    data.value = body.value;
  }
  if (body.description !== undefined) {
    data.description =
      typeof body.description === 'string' && body.description.trim()
        ? body.description.trim().slice(0, 500)
        : null;
  }

  if (Object.keys(data).length === 0) {
    return jsonError('No changes provided');
  }

  const updated = await prisma.websiteSetting.update({ where: { id }, data });

  await logActivity({
    userId: guard.user.id,
    action: 'setting.update',
    entity: 'WebsiteSetting',
    entityId: updated.id,
    details: { key: updated.key, ...data },
    ipAddress: getRequestIp(req),
  });

  return NextResponse.json({ setting: updated });
}

export async function DELETE(req: Request, context: RouteContext) {
  const guard = await requireApiPermission('settings:write');
  if (!guard.user) return guard.response;

  const { id } = await context.params;
  const setting = await prisma.websiteSetting.findUnique({ where: { id } });
  if (!setting) return jsonError('Setting not found', 404);

  await prisma.websiteSetting.delete({ where: { id } });

  await logActivity({
    userId: guard.user.id,
    action: 'setting.delete',
    entity: 'WebsiteSetting',
    entityId: setting.id,
    details: { key: setting.key },
    ipAddress: getRequestIp(req),
  });

  return NextResponse.json({ success: true });
}
