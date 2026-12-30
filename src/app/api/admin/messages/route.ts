import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { requireApiPermission } from '@/lib/api-auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const guard = await requireApiPermission('content:read');
  if (!guard.user) return guard.response;

  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ messages });
}
