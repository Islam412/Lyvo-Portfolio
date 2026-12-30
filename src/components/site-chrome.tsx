'use client';

import { usePathname } from 'next/navigation';
import { useLocale } from 'next-intl';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { PageTransition } from '@/components/page-transition';
import { useSiteConfig } from '@/components/site-config-provider';

/**
 * Renders the public site chrome (announcement bar, header, footer) for
 * regular pages while leaving admin routes with their own full-screen layout.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '';
  const locale = useLocale();
  const config = useSiteConfig();
  const isAdmin = /^\/(ar|en)?\/?admin(\/|$)/.test(pathname) || /^\/admin(\/|$)/.test(pathname);

  if (isAdmin) {
    return <>{children}</>;
  }

  const announcement = locale === 'ar' ? config.announcementTextAr : config.announcementTextEn;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {config.announcementEnabled && announcement ? (
        <div className="bg-primary px-4 py-2 text-center text-sm font-medium text-primary-foreground">
          {announcement}
        </div>
      ) : null}
      <Header />
      <PageTransition>
        <main className="flex-1">{children}</main>
      </PageTransition>
      <Footer />
    </div>
  );
}
