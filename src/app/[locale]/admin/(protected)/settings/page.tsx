import { getTranslations } from 'next-intl/server';
import prisma from '@/lib/db';
import { getCurrentUser, requirePermission } from '@/lib/auth';
import { SettingsManager } from '@/components/admin/settings-manager';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  await requirePermission('settings:read');
  const t = await getTranslations('Admin');
  const currentUser = await getCurrentUser();
  const canWrite = currentUser?.permissions.includes('settings:write') ?? false;

  const settings = await prisma.websiteSetting.findMany({ orderBy: { key: 'asc' } });

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t('settings.title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('settings.subtitle')}</p>
      </div>

      <SettingsManager
        settings={settings.map((s) => ({
          id: s.id,
          key: s.key,
          value: s.value,
          description: s.description,
        }))}
        canWrite={canWrite}
      />
    </div>
  );
}
