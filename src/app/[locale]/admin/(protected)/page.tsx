import { getLocale, getTranslations } from 'next-intl/server';
import prisma from '@/lib/db';
import { getCurrentUser, requireAuth } from '@/lib/auth';
import { Link } from '@/i18n/navigation';
import {
  Users,
  Shield,
  Palette,
  ArrowRight,
  Activity,
  FileText,
  UsersRound,
  Globe,
  LayoutGrid,
  Inbox,
} from 'lucide-react';
import { adminCard } from '@/components/admin/ui';

export const dynamic = 'force-dynamic';

function formatDate(date: Date, locale: string) {
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export default async function AdminDashboardPage() {
  await requireAuth();
  const t = await getTranslations('Admin');
  const locale = await getLocale();

  const currentUser = await getCurrentUser();
  const permissions = currentUser?.permissions ?? [];

  const [
    totalUsers,
    activeUsers,
    teamCount,
    sectionCount,
    messageCount,
    contentOverrideCount,
    recentUsers,
    recentActivity,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.teamMember.count(),
    prisma.sectionItem.count(),
    prisma.contactMessage.count(),
    prisma.contentOverride.count(),
    prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    }),
    prisma.activityLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 8,
      include: { user: { select: { name: true, email: true } } },
    }),
  ]);

  const stats = [
    {
      key: 'sectionItems',
      value: sectionCount,
      icon: LayoutGrid,
      className: 'bg-primary/10 text-primary',
    },
    {
      key: 'teamMembers',
      value: teamCount,
      icon: UsersRound,
      className: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    },
    {
      key: 'contactMessages',
      value: messageCount,
      icon: Inbox,
      className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    },
    {
      key: 'contentOverrides',
      value: contentOverrideCount,
      icon: FileText,
      className: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
    },
  ] as const;

  const quickActions = [
    ...(permissions.includes('content:read')
      ? [{ label: t('dashboard.manageSections'), href: '/admin/sections', icon: LayoutGrid }]
      : []),
    ...(permissions.includes('content:read')
      ? [{ label: t('dashboard.editContent'), href: '/admin/content', icon: FileText }]
      : []),
    ...(permissions.includes('team:read')
      ? [{ label: t('dashboard.manageTeam'), href: '/admin/team', icon: UsersRound }]
      : []),
    ...(permissions.includes('content:read')
      ? [{ label: t('dashboard.viewMessages'), href: '/admin/messages', icon: Inbox }]
      : []),
    ...(permissions.includes('theme:read')
      ? [{ label: t('dashboard.customizeTheme'), href: '/admin/theme', icon: Palette }]
      : []),
    ...(permissions.includes('settings:read')
      ? [{ label: t('dashboard.siteDetails'), href: '/admin/site', icon: Globe }]
      : []),
    ...(permissions.includes('users:read')
      ? [{ label: t('dashboard.manageUsers'), href: '/admin/users', icon: Users }]
      : []),
    ...(permissions.includes('roles:read')
      ? [{ label: t('dashboard.manageRoles'), href: '/admin/roles', icon: Shield }]
      : []),
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t('dashboard.title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('dashboard.subtitle')}</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.key} className={`${adminCard} p-5`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{t(`dashboard.${stat.key}`)}</p>
                  <p className="mt-1 text-3xl font-bold tracking-tight">{stat.value}</p>
                </div>
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.className}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick actions */}
      <div className={adminCard}>
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-semibold">{t('dashboard.quickActions')}</h2>
        </div>
        <div className="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="group flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-3 text-sm font-medium transition hover:border-primary/40 hover:bg-secondary"
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 text-primary" />
                  {action.label}
                </span>
                <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
              </Link>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Recent users */}
        <div className={adminCard}>
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="font-semibold">{t('dashboard.recentUsers')}</h2>
            <Link href="/admin/users" className="text-xs font-medium text-primary hover:underline">
              {t('dashboard.viewAll')}
            </Link>
          </div>
          <div className="divide-y divide-border">
            {recentUsers.length === 0 ? (
              <p className="p-5 text-sm text-muted-foreground">{t('dashboard.emptyUsers')}</p>
            ) : (
              recentUsers.map((user) => (
                <div key={user.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-primary">
                      {user.role}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {formatDate(user.createdAt, locale)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent activity */}
        <div className={adminCard}>
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="font-semibold">{t('dashboard.recentActivity')}</h2>
            <Link href="/admin/activity-logs" className="text-xs font-medium text-primary hover:underline">
              {t('dashboard.viewAll')}
            </Link>
          </div>
          <div className="divide-y divide-border">
            {recentActivity.length === 0 ? (
              <p className="p-5 text-sm text-muted-foreground">{t('dashboard.emptyActivity')}</p>
            ) : (
              recentActivity.map((log) => (
                <div key={log.id} className="flex items-start gap-3 px-5 py-3">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                    <Activity className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{log.action}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {log.user?.name || t('logs.system')} · {log.entity}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-muted-foreground">
                    {formatDate(log.createdAt, locale)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
