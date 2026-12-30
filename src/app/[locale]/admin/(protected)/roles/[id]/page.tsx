import { notFound } from 'next/navigation';
import prisma from '@/lib/db';
import { getCurrentUser, requirePermission } from '@/lib/auth';
import { RoleForm } from '@/components/admin/role-form';

export const dynamic = 'force-dynamic';

function parsePermissions(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed.filter((p) => typeof p === 'string') : [];
  } catch {
    return [];
  }
}

export default async function AdminEditRolePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission('roles:read');
  const { id } = await params;
  const currentUser = await getCurrentUser();
  const canWrite = currentUser?.permissions.includes('roles:write') ?? false;

  const [role, permissions] = await Promise.all([
    prisma.role.findUnique({ where: { id } }),
    prisma.permission.findMany({ orderBy: [{ module: 'asc' }, { action: 'asc' }] }),
  ]);

  if (!role) notFound();

  const rolePermissions =
    role.name === 'SUPER_ADMIN'
      ? permissions.map((p) => p.name)
      : parsePermissions(role.permissions);

  return (
    <RoleForm
      mode="edit"
      role={{
        id: role.id,
        name: role.name,
        description: role.description,
        isSystem: role.isSystem,
        permissions: rolePermissions,
      }}
      permissions={permissions}
      canWrite={canWrite}
    />
  );
}
