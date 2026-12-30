import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import prisma from '@/lib/db';
import { requireApiPermission, jsonError } from '@/lib/api-auth';
import { logActivity, getRequestIp } from '@/lib/activity';
import { cleanSectionField, isSectionKind, type SectionKind } from '@/lib/sections';

export const dynamic = 'force-dynamic';

export async function GET() {
  const guard = await requireApiPermission('content:read');
  if (!guard.user) return guard.response;

  const items = await prisma.sectionItem.findMany({
    orderBy: [{ kind: 'asc' }, { sortOrder: 'asc' }, { createdAt: 'asc' }],
  });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const guard = await requireApiPermission('content:write');
  if (!guard.user) return guard.response;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return jsonError('Invalid request body');
  }

  const kind = body.kind as SectionKind;
  if (!isSectionKind(kind)) {
    return jsonError('Invalid section kind');
  }

  const titleAr = cleanSectionField('titleAr', body.titleAr);
  const titleEn = cleanSectionField('titleEn', body.titleEn);
  const descAr = cleanSectionField('descAr', body.descAr);
  const descEn = cleanSectionField('descEn', body.descEn);

  if (kind !== 'stats' && !titleAr && !titleEn) {
    return jsonError('Title is required');
  }
  if (kind === 'stats' && !body.value) {
    return jsonError('Value is required for stats');
  }

  const item = await prisma.sectionItem.create({
    data: {
      kind,
      icon: cleanSectionField('icon', body.icon),
      titleAr,
      titleEn: titleEn || titleAr,
      descAr,
      descEn: descEn || descAr,
      prefix: cleanSectionField('prefix', body.prefix),
      value: cleanSectionField('value', body.value),
      suffix: cleanSectionField('suffix', body.suffix),
      link: cleanSectionField('link', body.link),
      metaAr: cleanSectionField('metaAr', body.metaAr),
      metaEn: cleanSectionField('metaEn', body.metaEn || body.metaAr),
      published: body.published !== false,
      sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 0,
    },
  });

  await logActivity({
    userId: guard.user.id,
    action: 'section.create',
    entity: 'SectionItem',
    entityId: item.id,
    details: { kind, titleAr },
    ipAddress: getRequestIp(req),
  });

  revalidatePath('/', 'layout');
  return NextResponse.json({ item }, { status: 201 });
}
