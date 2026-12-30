import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import prisma from '@/lib/db';
import { requireApiPermission, jsonError } from '@/lib/api-auth';
import { logActivity, getRequestIp } from '@/lib/activity';
import { cleanSectionField } from '@/lib/sections';

const EDITABLE_FIELDS = [
  'icon',
  'titleAr',
  'titleEn',
  'descAr',
  'descEn',
  'prefix',
  'value',
  'suffix',
  'link',
  'metaAr',
  'metaEn',
] as const;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireApiPermission('content:read');
  if (!guard.user) return guard.response;

  const { id } = await params;
  const item = await prisma.sectionItem.findUnique({ where: { id } });
  if (!item) return jsonError('Item not found', 404);
  return NextResponse.json({ item });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireApiPermission('content:write');
  if (!guard.user) return guard.response;

  const { id } = await params;
  const target = await prisma.sectionItem.findUnique({ where: { id } });
  if (!target) return jsonError('Item not found', 404);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return jsonError('Invalid request body');
  }

  const data: Record<string, unknown> = {};
  for (const field of EDITABLE_FIELDS) {
    if (body[field] !== undefined) data[field] = cleanSectionField(field, body[field]);
  }
  if (body.published !== undefined) {
    data.published = body.published === true || body.published === 'true';
  }
  if (body.sortOrder !== undefined && Number.isFinite(Number(body.sortOrder))) {
    data.sortOrder = Number(body.sortOrder);
  }

  if (Object.keys(data).length === 0) return jsonError('No fields to update');

  const item = await prisma.sectionItem.update({ where: { id }, data });

  await logActivity({
    userId: guard.user.id,
    action: 'section.update',
    entity: 'SectionItem',
    entityId: item.id,
    details: { kind: item.kind },
    ipAddress: getRequestIp(req),
  });

  revalidatePath('/', 'layout');
  return NextResponse.json({ item });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireApiPermission('content:write');
  if (!guard.user) return guard.response;

  const { id } = await params;
  const target = await prisma.sectionItem.findUnique({ where: { id } });
  if (!target) return jsonError('Item not found', 404);

  await prisma.sectionItem.delete({ where: { id } });

  await logActivity({
    userId: guard.user.id,
    action: 'section.delete',
    entity: 'SectionItem',
    entityId: id,
    details: { kind: target.kind, titleAr: target.titleAr },
    ipAddress: getRequestIp(req),
  });

  revalidatePath('/', 'layout');
  return NextResponse.json({ success: true });
}
