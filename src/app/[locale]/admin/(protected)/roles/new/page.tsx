import prisma from '@/lib/db';
import { requirePermission } from '@/lib/auth';
import { RoleForm } from '@/components/admin/role-form';

export const dynamic = 'force-dynamic';

export default async function AdminCreateRolePage() {
  await requirePermission('roles:write');
  const permissions = await prisma.permission.findMany({
    orderBy: [{ module: 'asc' }, { action: 'asc' }],
  });

  return <RoleForm mode="create" permissions={permissions} canWrite />;
}
