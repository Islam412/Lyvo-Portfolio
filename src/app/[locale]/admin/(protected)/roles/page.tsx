import { getTranslations } from 'next-intl/server';
import { Plus } from 'lucide-react';
import prisma from '@/lib/db';
import { getCurrentUser, requirePermission } from '@/lib/auth';
import { Link } from '@/i18n/navigation';
import { adminBadge, adminBtnPrimary, adminCard } from '@/components/admin/ui';

export const dynamic = 'force-dynamic';

function parsePermissions(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed.filter((p) => typeof p === 'string') : [];
  } catch {
    return [];
  }
}

export default async function AdminRolesPage() {
  await requirePermission('roles:read');
  const t = await getTranslations('Admin');
  const currentUser = await getCurrentUser();
  const canWrite = currentUser?.permissions.includes('roles:write') ?? false;

  const [roles, counts] = await Promise.all([
    prisma.role.findMany({ orderBy: [{ isSystem: 'desc' }, { name: 'asc' }] }),
    prisma.user.groupBy({ by: ['role'], _count: { _all: true } }),
  ]);
  const countMap = new Map(counts.map((c) => [c.role, c._count._all]));

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t('roles.title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('roles.subtitle')}</p>
        </div>
        {canWrite ? (
          <Link href="/admin/roles/new" className={adminBtnPrimary}>
            <Plus className="h-4 w-4" />
            {t('roles.addRole')}
          </Link>
        ) : null}
      </div>

      {roles.length === 0 ? (
        <div className={`${adminCard} p-10 text-center text-sm text-muted-foreground`}>
          {t('roles.empty')}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {roles.map((role) => {
            const perms = parsePermissions(role.permissions);
            return (
              <Link
                key={role.id}
                href={`/admin/roles/${role.id}`}
                className={`${adminCard} block p-5 transition hover:border-primary/40 hover:shadow-md`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold" dir="ltr">
                      {role.name}
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {role.description || '—'}
                    </p>
                  </div>
                  <span
                    className={`${adminBadge} shrink-0 ${
                      role.isSystem
                        ? 'border-border bg-secondary text-muted-foreground'
                        : 'border-primary/20 bg-primary/10 text-primary'
                    }`}
                  >
                    {role.isSystem ? t('roles.system') : t('roles.custom')}
                  </span>
                </div>
                <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                  <span>{t('roles.permissionCount', { count: perms.length })}</span>
                  <span>
                    {t('roles.usersCount')}: {countMap.get(role.name) ?? 0}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
