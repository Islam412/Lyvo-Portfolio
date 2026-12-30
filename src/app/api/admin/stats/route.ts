import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { requireApiUser, jsonError } from '@/lib/api-auth';

export async function GET() {
  const guard = await requireApiUser();
  if (!guard.user) return guard.response;

  if (guard.user.role === 'USER' || guard.user.permissions.length === 0) {
    return jsonError('Forbidden', 403);
  }

  const [
    users,
    activeUsers,
    roles,
    permissions,
    settings,
    activityLogs,
    recentUsers,
    recentActivity,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.role.count(),
    prisma.permission.count(),
    prisma.websiteSetting.count(),
    prisma.activityLog.count(),
    prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    }),
    prisma.activityLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 8,
      include: { user: { select: { name: true, email: true } } },
    }),
  ]);

  return NextResponse.json({
    stats: {
      users,
      activeUsers,
      roles,
      permissions,
      settings,
      activityLogs,
    },
    recentUsers,
    recentActivity,
  });
}
