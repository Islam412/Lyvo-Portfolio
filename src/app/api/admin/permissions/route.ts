import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { requireApiPermission } from '@/lib/api-auth';

export async function GET() {
  const guard = await requireApiPermission('roles:read');
  if (!guard.user) return guard.response;

  const permissions = await prisma.permission.findMany({
    orderBy: [{ module: 'asc' }, { action: 'asc' }],
  });

  return NextResponse.json({ permissions });
}
