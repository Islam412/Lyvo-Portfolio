import { getLocale, getTranslations } from 'next-intl/server';
import { getCurrentUser } from '@/lib/auth';
import { ShieldAlert } from 'lucide-react';
import { adminBtnPrimary, adminCard } from '@/components/admin/ui';

export const dynamic = 'force-dynamic';

export default async function UnauthorizedPage() {
  const t = await getTranslations('Admin');
  const locale = await getLocale();
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className={`${adminCard} w-full max-w-md p-8 text-center`}>
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="text-xl font-bold">{t('unauthorized.title')}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t('unauthorized.description')}</p>
        <div className="mt-6">
          {user ? (
            <a href={`/${locale}/admin`} className={adminBtnPrimary}>
              {t('unauthorized.back')}
            </a>
          ) : (
            <a href={`/${locale}/admin/login`} className={adminBtnPrimary}>
              {t('unauthorized.backLogin')}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
