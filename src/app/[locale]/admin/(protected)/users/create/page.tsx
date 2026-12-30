import { getCurrentUser, requirePermission } from '@/lib/auth';
import prisma from '@/lib/db';
import { UserForm } from '@/components/admin/user-form';

export const dynamic = 'force-dynamic';

export default async function AdminCreateUserPage() {
  await requirePermission('users:create');
  const currentUser = await getCurrentUser();
  const roles = await prisma.role.findMany({
    orderBy: { name: 'asc' },
    select: { name: true, description: true },
  });

  return (
    <UserForm
      mode="create"
      roles={roles}
      canWrite
      currentUserRole={currentUser?.role ?? 'USER'}
    />
  );
}
