// src/components/footer.tsx
'use client';

import { useTranslations } from 'next-intl';
import { Mail, MessageCircle, Briefcase, ArrowUp } from 'lucide-react';
import { Link } from '@/i18n/navigation';

export function Footer() {
  const t = useTranslations('Footer');
  const th = useTranslations('Header');

  return (
    <footer className="relative border-t border-gray-200/20 dark:border-white/5 bg-muted/30 dark:bg-zinc-950 pt-16 pb-8 overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-primary/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="container mx-auto px-4 md:px-8 relative z-10">
        <div className="grid gap-12 md:grid-cols-4 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <h3 className="mb-4 text-2xl font-bold bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent">
              Lyvo Shop
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
              {t('company_desc')}
            </p>
            <div className="mt-6 flex items-center gap-4">
              <a href="mailto:info@lyvoeg.com" className="p-2 rounded-full bg-white/5 dark:bg-white/5 hover:bg-primary/20 text-muted-foreground hover:text-primary transition-all">
                <Mail className="h-5 w-5" />
              </a>
              <a href="https://wa.me/201111004406" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full bg-white/5 dark:bg-white/5 hover:bg-primary/20 text-muted-foreground hover:text-primary transition-all">
                <MessageCircle className="h-5 w-5" />
              </a>
              <a href="#" className="p-2 rounded-full bg-white/5 dark:bg-white/5 hover:bg-primary/20 text-muted-foreground hover:text-primary transition-all">
                <Briefcase className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-foreground">{t('company_col')}</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/about" className="hover:text-primary transition-colors">{th('about')}</Link></li>
              <li><Link href="/careers" className="hover:text-primary transition-colors">{th('careers')}</Link></li>
              <li><Link href="/blog" className="hover:text-primary transition-colors">{t('blog')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-foreground">{t('services_col')}</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/sellers" className="hover:text-primary transition-colors">{th('sellers')}</Link></li>
              <li><Link href="/services" className="hover:text-primary transition-colors">{th('services')}</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">{th('contact')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-foreground">{t('newsletter')}</h4>
            <form className="flex flex-col gap-3">
              <input
                type="email"
                placeholder={t('emailPlaceholder')}
                className="w-full rounded-xl border border-gray-200/20 dark:border-white/10 bg-background/50 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              />
              <button className="w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-all shadow-lg shadow-primary/20">
                {t('subscribe')}
              </button>
            </form>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-gray-200/20 dark:border-white/5 pt-8 md:flex-row">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Lyvo Shop. {t('rights')}
          </p>
          <a href="#top" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
            {t('back_to_top')} <ArrowUp className="h-4 w-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}