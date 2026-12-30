import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import prisma from '@/lib/db';
import { requireApiPermission, jsonError } from '@/lib/api-auth';
import { logActivity, getRequestIp } from '@/lib/activity';
import {
  CONTENT_LOCALES,
  isEditableKey,
  listContentEntries,
  sanitizeContentValue,
  type ContentLocale,
} from '@/lib/content';

export const dynamic = 'force-dynamic';

export async function GET() {
  const guard = await requireApiPermission('content:read');
  if (!guard.user) return guard.response;

  const entries = await listContentEntries();
  return NextResponse.json({ entries });
}

export async function PUT(req: Request) {
  const guard = await requireApiPermission('content:write');
  if (!guard.user) return guard.response;

  let body: { changes?: Array<{ locale?: string; key?: string; value?: string | null }> };
  try {
    body = await req.json();
  } catch {
    return jsonError('Invalid request body');
  }

  const changes = Array.isArray(body.changes) ? body.changes : null;
  if (!changes || changes.length === 0) {
    return jsonError('No changes provided');
  }

  const applied: string[] = [];
  for (const change of changes) {
    const locale = change.locale as ContentLocale;
    const key = typeof change.key === 'string' ? change.key : '';
    if (!CONTENT_LOCALES.includes(locale)) {
      return jsonError(`Invalid locale: ${change.locale}`);
    }
    if (!isEditableKey(key)) {
      return jsonError(`Unknown content key: ${key}`);
    }

    if (change.value === null || change.value === undefined) {
      await prisma.contentOverride.deleteMany({ where: { locale, key } });
      applied.push(`reset:${locale}:${key}`);
      continue;
    }

    const value = sanitizeContentValue(change.value);
    if (value === null) {
      return jsonError(`Invalid value for ${key}`);
    }

    await prisma.contentOverride.upsert({
      where: { locale_key: { locale, key } },
      create: { locale, key, value },
      update: { value },
    });
    applied.push(`${locale}:${key}`);
  }

  await logActivity({
    userId: guard.user.id,
    action: 'content.update',
    entity: 'ContentOverride',
    details: { count: applied.length, keys: applied.slice(0, 40) },
    ipAddress: getRequestIp(req),
  });

  revalidatePath('/', 'layout');

  const entries = await listContentEntries();
  return NextResponse.json({ success: true, updated: applied.length, entries });
}

export async function DELETE(req: Request) {
  const guard = await requireApiPermission('content:write');
  if (!guard.user) return guard.response;

  const result = await prisma.contentOverride.deleteMany({});

  await logActivity({
    userId: guard.user.id,
    action: 'content.reset',
    entity: 'ContentOverride',
    details: { deleted: result.count },
    ipAddress: getRequestIp(req),
  });

  revalidatePath('/', 'layout');

  const entries = await listContentEntries();
  return NextResponse.json({ success: true, deleted: result.count, entries });
}
