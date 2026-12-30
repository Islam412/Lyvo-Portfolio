import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { requireApiPermission, jsonError } from '@/lib/api-auth';
import { logActivity, getRequestIp } from '@/lib/activity';

const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,80}$/;

function clean(value: unknown, max = 2000): string {
  return typeof value === 'string' ? value.replace(/[<>]/g, '').trim().slice(0, max) : '';
}

export async function GET() {
  const guard = await requireApiPermission('team:read');
  if (!guard.user) return guard.response;

  const members = await prisma.teamMember.findMany({
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  });
  return NextResponse.json({ members });
}

export async function POST(req: Request) {
  const guard = await requireApiPermission('team:write');
  if (!guard.user) return guard.response;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return jsonError('Invalid request body');
  }

  const slug = clean(body.slug, 80).toLowerCase();
  const nameAr = clean(body.nameAr, 150);
  const nameEn = clean(body.nameEn, 150);
  const roleAr = clean(body.roleAr, 150);
  const roleEn = clean(body.roleEn, 150);

  if (!SLUG_RE.test(slug)) {
    return jsonError('Slug must be 2-80 characters (lowercase letters, numbers, dashes)');
  }
  if (!nameAr || !nameEn) return jsonError('Name (Arabic and English) is required');
  if (!roleAr || !roleEn) return jsonError('Role (Arabic and English) is required');

  const existing = await prisma.teamMember.findUnique({ where: { slug } });
  if (existing) return jsonError('Slug is already in use', 409);

  const member = await prisma.teamMember.create({
    data: {
      slug,
      nameAr,
      nameEn,
      roleAr,
      roleEn,
      bioAr: clean(body.bioAr, 3000),
      bioEn: clean(body.bioEn, 3000),
      image: clean(body.image, 500),
      linkedin: clean(body.linkedin, 500),
      published: body.published !== false,
      sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 0,
    },
  });

  await logActivity({
    userId: guard.user.id,
    action: 'team.create',
    entity: 'TeamMember',
    entityId: member.id,
    details: { slug, nameEn },
    ipAddress: getRequestIp(req),
  });

  return NextResponse.json({ member }, { status: 201 });
}
