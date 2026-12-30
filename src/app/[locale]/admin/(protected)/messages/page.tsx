import prisma from '@/lib/db';
import { getCurrentUser, requirePermission } from '@/lib/auth';
import { MessagesManager } from '@/components/admin/messages-manager';

export const dynamic = 'force-dynamic';

export default async function AdminMessagesPage() {
  await requirePermission('content:read');
  const currentUser = await getCurrentUser();
  const canWrite = currentUser?.permissions.includes('content:write') ?? false;

  const rows = await prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' } });

  return (
    <MessagesManager
      initialMessages={rows.map((row) => ({
        id: row.id,
        name: row.name,
        email: row.email,
        message: row.message,
        locale: row.locale,
        isRead: row.isRead,
        createdAt: row.createdAt.toISOString(),
      }))}
      canWrite={canWrite}
    />
  );
}
