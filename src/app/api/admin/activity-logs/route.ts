import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { requireApiPermission } from '@/lib/api-auth';

export async function GET(req: Request) {
  const guard = await requireApiPermission('activity-logs:read');
  if (!guard.user) return guard.response;

  const url = new URL(req.url);
  const limitRaw = Number(url.searchParams.get('limit') || '50');
  const offsetRaw = Number(url.searchParams.get('offset') || '0');
  const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(limitRaw, 1), 200) : 50;
  const offset = Number.isFinite(offsetRaw) ? Math.max(offsetRaw, 0) : 0;

  const [logs, total] = await Promise.all([
    prisma.activityLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    }),
    prisma.activityLog.count(),
  ]);

  return NextResponse.json({ logs, total, limit, offset });
}
