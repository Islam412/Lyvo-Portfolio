import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import prisma from '@/lib/db';
import { requireApiPermission, jsonError } from '@/lib/api-auth';
import { logActivity, getRequestIp } from '@/lib/activity';
import { normalizeTheme, THEME_FIELDS, type ThemeValues } from '@/lib/theme';

async function getOrCreateTheme() {
  const existing = await prisma.themeSetting.findUnique({ where: { id: 'default-theme' } });
  if (existing) return existing;
  return prisma.themeSetting.create({ data: { id: 'default-theme' } });
}

export async function GET() {
  const guard = await requireApiPermission('theme:read');
  if (!guard.user) return guard.response;

  const theme = await getOrCreateTheme();
  return NextResponse.json({ theme });
}

export async function PUT(req: Request) {
  const guard = await requireApiPermission('theme:write');
  if (!guard.user) return guard.response;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return jsonError('Invalid request body');
  }

  const data: Record<string, string> = {};

  const themeInput: Partial<Record<keyof ThemeValues, unknown>> = {};
  for (const field of THEME_FIELDS) {
    if (body[field] !== undefined) themeInput[field] = body[field];
  }
  if (Object.keys(themeInput).length > 0) {
    const normalized = normalizeTheme(themeInput);
    for (const field of THEME_FIELDS) {
      if (body[field] !== undefined) data[field] = normalized[field];
    }
  }

  // JSON-valued optional configuration fields
  for (const jsonField of ['colorPalette', 'sidebarConfig', 'appearancePrefs'] as const) {
    if (body[jsonField] !== undefined) {
      try {
        const raw = body[jsonField];
        const stringified = typeof raw === 'string' ? raw : JSON.stringify(raw);
        JSON.parse(stringified);
        data[jsonField] = stringified;
      } catch {
        return jsonError(`${jsonField} must be valid JSON`);
      }
    }
  }

  if (Object.keys(data).length === 0) {
    return jsonError('No theme fields provided');
  }

  await getOrCreateTheme();
  const theme = await prisma.themeSetting.update({
    where: { id: 'default-theme' },
    data,
  });

  await logActivity({
    userId: guard.user.id,
    action: 'theme.update',
    entity: 'ThemeSetting',
    entityId: theme.id,
    details: data,
    ipAddress: getRequestIp(req),
  });

  revalidatePath('/', 'layout');

  return NextResponse.json({ theme });
}
