import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireApiPermission, jsonError } from '@/lib/api-auth';
import { logActivity, getRequestIp } from '@/lib/activity';
import { DEFAULT_SITE_CONFIG, getSiteConfig, normalizeSiteConfig, saveSiteConfig } from '@/lib/site-config';

export const dynamic = 'force-dynamic';

export async function GET() {
  const guard = await requireApiPermission('settings:read');
  if (!guard.user) return guard.response;

  const config = await getSiteConfig();
  return NextResponse.json({ config });
}

export async function PUT(req: Request) {
  const guard = await requireApiPermission('settings:write');
  if (!guard.user) return guard.response;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return jsonError('Invalid request body');
  }

  const config = normalizeSiteConfig(body);
  const saved = await saveSiteConfig(config);

  await logActivity({
    userId: guard.user.id,
    action: 'site-config.update',
    entity: 'WebsiteSetting',
    entityId: 'site_config',
    details: { keys: Object.keys(body) },
    ipAddress: getRequestIp(req),
  });

  revalidatePath('/', 'layout');

  return NextResponse.json({ success: true, config: saved });
}

export async function DELETE(req: Request) {
  const guard = await requireApiPermission('settings:write');
  if (!guard.user) return guard.response;

  const saved = await saveSiteConfig(DEFAULT_SITE_CONFIG);

  await logActivity({
    userId: guard.user.id,
    action: 'site-config.reset',
    entity: 'WebsiteSetting',
    entityId: 'site_config',
    details: { reset: true },
    ipAddress: getRequestIp(req),
  });

  revalidatePath('/', 'layout');

  return NextResponse.json({ success: true, config: saved });
}
