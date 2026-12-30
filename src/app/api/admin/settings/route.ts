import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { requireApiPermission, jsonError } from '@/lib/api-auth';
import { logActivity, getRequestIp } from '@/lib/activity';

const KEY_RE = /^[a-zA-Z0-9_.-]{1,100}$/;

export async function GET() {
  const guard = await requireApiPermission('settings:read');
  if (!guard.user) return guard.response;

  const settings = await prisma.websiteSetting.findMany({ orderBy: { key: 'asc' } });
  return NextResponse.json({ settings });
}

export async function POST(req: Request) {
  const guard = await requireApiPermission('settings:write');
  if (!guard.user) return guard.response;

  let body: { key?: string; value?: string; description?: string };
  try {
    body = await req.json();
  } catch {
    return jsonError('Invalid request body');
  }

  const key = typeof body.key === 'string' ? body.key.trim() : '';
  if (!KEY_RE.test(key)) {
    return jsonError('Key may contain letters, numbers, dots, dashes and underscores (max 100)');
  }
  if (typeof body.value !== 'string') {
    return jsonError('Value is required');
  }
  const value = body.value;
  const description =
    typeof body.description === 'string' && body.description.trim()
      ? body.description.trim().slice(0, 500)
      : null;

  const setting = await prisma.websiteSetting.upsert({
    where: { key },
    create: { key, value, description },
    update: { value, description },
  });

  await logActivity({
    userId: guard.user.id,
    action: 'setting.upsert',
    entity: 'WebsiteSetting',
    entityId: setting.id,
    details: { key, value, description },
    ipAddress: getRequestIp(req),
  });

  return NextResponse.json({ setting }, { status: 201 });
}
