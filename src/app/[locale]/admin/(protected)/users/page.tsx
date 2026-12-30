import { getTranslations } from 'next-intl/server';
import { Plus } from 'lucide-react';
import prisma from '@/lib/db';
import { getCurrentUser, requirePermission } from '@/lib/auth';
import { Link } from '@/i18n/navigation';
import { UsersTable } from '@/components/admin/users-table';
import { adminBtnPrimary } from '@/components/admin/ui';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  await requirePermission('users:read');
  const t = await getTranslations('Admin');
  const currentUser = await getCurrentUser();
  const permissions = currentUser?.permissions ?? [];

  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      username: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  const canCreate = permissions.includes('users:create');

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t('users.title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('users.subtitle')}</p>
        </div>
        {canCreate ? (
          <Link href="/admin/users/create" className={adminBtnPrimary}>
            <Plus className="h-4 w-4" />
            {t('users.addUser')}
          </Link>
        ) : null}
      </div>

      <UsersTable
        users={users.map((u) => ({ ...u, createdAt: u.createdAt.toISOString() }))}
        currentUserId={currentUser?.id ?? ''}
        canUpdate={permissions.includes('users:update')}
        canDelete={permissions.includes('users:delete')}
      />
    </div>
  );
}
