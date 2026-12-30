import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { requireApiPermission, jsonError } from '@/lib/api-auth';
import { logActivity, getRequestIp } from '@/lib/activity';

const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,80}$/;

function clean(value: unknown, max = 2000): string {
  return typeof value === 'string' ? value.replace(/[<>]/g, '').trim().slice(0, max) : '';
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireApiPermission('team:read');
  if (!guard.user) return guard.response;

  const { id } = await params;
  const member = await prisma.teamMember.findUnique({ where: { id } });
  if (!member) return jsonError('Team member not found', 404);
  return NextResponse.json({ member });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireApiPermission('team:write');
  if (!guard.user) return guard.response;

  const { id } = await params;
  const target = await prisma.teamMember.findUnique({ where: { id } });
  if (!target) return jsonError('Team member not found', 404);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return jsonError('Invalid request body');
  }

  const data: Record<string, unknown> = {};

  if (body.slug !== undefined) {
    const slug = clean(body.slug, 80).toLowerCase();
    if (!SLUG_RE.test(slug)) {
      return jsonError('Slug must be 2-80 characters (lowercase letters, numbers, dashes)');
    }
    if (slug !== target.slug) {
      const exists = await prisma.teamMember.findUnique({ where: { slug } });
      if (exists) return jsonError('Slug is already in use', 409);
    }
    data.slug = slug;
  }

  for (const field of ['nameAr', 'nameEn', 'roleAr', 'roleEn'] as const) {
    if (body[field] !== undefined) {
      const val = clean(body[field], 150);
      if (!val) return jsonError(`${field} is required`);
      data[field] = val;
    }
  }
  for (const field of ['bioAr', 'bioEn'] as const) {
    if (body[field] !== undefined) data[field] = clean(body[field], 3000);
  }
  for (const field of ['image', 'linkedin'] as const) {
    if (body[field] !== undefined) data[field] = clean(body[field], 500);
  }
  if (body.published !== undefined) data.published = body.published === true || body.published === 'true';
  if (body.sortOrder !== undefined && Number.isFinite(Number(body.sortOrder))) {
    data.sortOrder = Number(body.sortOrder);
  }

  if (Object.keys(data).length === 0) return jsonError('No fields to update');

  const member = await prisma.teamMember.update({ where: { id }, data });

  await logActivity({
    userId: guard.user.id,
    action: 'team.update',
    entity: 'TeamMember',
    entityId: member.id,
    details: data,
    ipAddress: getRequestIp(req),
  });

  return NextResponse.json({ member });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireApiPermission('team:write');
  if (!guard.user) return guard.response;

  const { id } = await params;
  const target = await prisma.teamMember.findUnique({ where: { id } });
  if (!target) return jsonError('Team member not found', 404);

  await prisma.teamMember.delete({ where: { id } });

  await logActivity({
    userId: guard.user.id,
    action: 'team.delete',
    entity: 'TeamMember',
    entityId: id,
    details: { slug: target.slug },
    ipAddress: getRequestIp(req),
  });

  return NextResponse.json({ success: true });
}
