import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { ThemeProvider } from '@/components/theme-provider';
import { SiteChrome } from '@/components/site-chrome';
import { SiteConfigProvider } from '@/components/site-config-provider';
import { buildThemeCss } from '@/lib/theme';
import { getSiteConfig } from '@/lib/site-config';
import { getMergedMessages } from '@/lib/content';
import prisma from '@/lib/db';
import '../globals.css';

export const dynamic = 'force-dynamic';

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  let themeCss = '';
  let layoutMode = 'default';
  try {
    const theme = await prisma.themeSetting.findUnique({
      where: { id: 'default-theme' },
    });
    if (theme) {
      themeCss = buildThemeCss(theme);
      layoutMode = theme.layoutMode || 'default';
    }
  } catch {
    // Database may not be ready yet during build; fall back to CSS defaults.
  }

  const siteConfig = await getSiteConfig();
  const messages = (await getMergedMessages(locale)) as Record<string, unknown>;

  return (
    <html
      lang={locale}
      dir={dir}
      data-layout={layoutMode}
      suppressHydrationWarning
      className="scroll-smooth"
    >
      <head>
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme');
                  var supportDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches === true;
                  if (!theme && supportDarkMode) theme = 'dark';
                  if (!theme) theme = 'light';
                  document.documentElement.classList.add(theme);
                } catch (e) {}
              })();
            `,
          }}
        />
        {themeCss ? (
          <style id="lyvo-theme" dangerouslySetInnerHTML={{ __html: themeCss }} />
        ) : null}
      </head>
      <body id="top" className="antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <NextIntlClientProvider messages={messages as never}>
            <SiteConfigProvider config={siteConfig}>
              <SiteChrome>{children}</SiteChrome>
            </SiteConfigProvider>
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
