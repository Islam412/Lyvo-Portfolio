import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { requireApiPermission, jsonError } from '@/lib/api-auth';
import { logActivity, getRequestIp } from '@/lib/activity';

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireApiPermission('content:write');
  if (!guard.user) return guard.response;

  const { id } = await params;
  const target = await prisma.contactMessage.findUnique({ where: { id } });
  if (!target) return jsonError('Message not found', 404);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return jsonError('Invalid request body');
  }

  const message = await prisma.contactMessage.update({
    where: { id },
    data: { isRead: body.isRead === true },
  });
  return NextResponse.json({ message });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireApiPermission('content:write');
  if (!guard.user) return guard.response;

  const { id } = await params;
  const target = await prisma.contactMessage.findUnique({ where: { id } });
  if (!target) return jsonError('Message not found', 404);

  await prisma.contactMessage.delete({ where: { id } });

  await logActivity({
    userId: guard.user.id,
    action: 'message.delete',
    entity: 'ContactMessage',
    entityId: id,
    details: { email: target.email },
    ipAddress: getRequestIp(req),
  });

  return NextResponse.json({ success: true });
}
