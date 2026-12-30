import { notFound } from 'next/navigation';
import { getCurrentUser, requirePermission } from '@/lib/auth';
import prisma from '@/lib/db';
import { UserForm } from '@/components/admin/user-form';

export const dynamic = 'force-dynamic';

export default async function AdminEditUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission('users:read');
  const { id } = await params;
  const currentUser = await getCurrentUser();

  const [user, roles] = await Promise.all([
    prisma.user.findUnique({
      where: { id },
      select: { id: true, username: true, name: true, email: true, role: true, isActive: true },
    }),
    prisma.role.findMany({
      orderBy: { name: 'asc' },
      select: { name: true, description: true },
    }),
  ]);

  if (!user) notFound();

  const permissions = currentUser?.permissions ?? [];
  const canWrite = permissions.includes('users:update');
  const canDelete = permissions.includes('users:delete') && currentUser?.id !== user.id;

  return (
    <UserForm
      mode="edit"
      roles={roles}
      user={user}
      canWrite={canWrite}
      canDelete={canDelete}
      currentUserRole={currentUser?.role ?? 'USER'}
    />
  );
}
