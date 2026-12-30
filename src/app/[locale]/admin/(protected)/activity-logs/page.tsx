import { getLocale, getTranslations } from 'next-intl/server';
import prisma from '@/lib/db';
import { requirePermission } from '@/lib/auth';
import { adminCard } from '@/components/admin/ui';

export const dynamic = 'force-dynamic';

function formatDate(date: Date, locale: string) {
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export default async function AdminActivityLogsPage() {
  await requirePermission('activity-logs:read');
  const t = await getTranslations('Admin');
  const locale = await getLocale();

  const logs = await prisma.activityLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: { user: { select: { name: true, email: true } } },
  });

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t('logs.title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('logs.subtitle')}</p>
      </div>

      <div className={`${adminCard} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-secondary/50 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-start font-medium">{t('logs.time')}</th>
                <th className="px-4 py-3 text-start font-medium">{t('logs.user')}</th>
                <th className="px-4 py-3 text-start font-medium">{t('logs.action')}</th>
                <th className="px-4 py-3 text-start font-medium">{t('logs.entity')}</th>
                <th className="px-4 py-3 text-start font-medium">{t('logs.details')}</th>
                <th className="px-4 py-3 text-start font-medium">{t('logs.ip')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                    {t('logs.empty')}
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-secondary/30">
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                      {formatDate(log.createdAt, locale)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium">{log.user?.name || t('logs.system')}</p>
                      <p className="text-xs text-muted-foreground">{log.user?.email || '—'}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-xs text-primary" dir="ltr">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">{log.entity}</td>
                    <td className="max-w-xs px-4 py-3">
                      <p className="truncate font-mono text-xs text-muted-foreground" dir="ltr" title={log.details || ''}>
                        {log.details || '—'}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground" dir="ltr">
                      {log.ipAddress || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
