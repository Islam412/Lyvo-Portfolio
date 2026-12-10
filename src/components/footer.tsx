// src/components/footer.tsx
'use client';

import { useTranslations } from 'next-intl';
import { Mail, MessageCircle, Briefcase, ArrowUp } from 'lucide-react';
import { Link } from '@/i18n/navigation';

export function Footer() {
  const t = useTranslations('Footer');

  return (
    <footer className="relative border-t bg-muted/20 pt-16 pb-8 overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[300px] bg-primary/5 blur-[100px] pointer-events-none" />

      <div className="container mx-auto px-4 md:px-8 relative z-10">
        <div className="grid gap-12 md:grid-cols-4 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-2">
            <h3 className="mb-4 text-2xl font-bold text-primary">Lyvo Shop</h3>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
              {t('company_desc')}
            </p>
            <div className="mt-6 flex items-center gap-4">
              <a href="mailto:info@lyvoeg.com" className="text-muted-foreground hover:text-primary transition-colors">
                <Mail className="h-5 w-5" />
              </a>
              <a href="https://wa.me/201111004406" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                <MessageCircle className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Briefcase className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider">{t('company_col')}</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/about" className="hover:text-primary transition-colors">{useTranslations('Header')('about')}</Link></li>
              <li><Link href="/careers" className="hover:text-primary transition-colors">{useTranslations('Header')('careers')}</Link></li>
              <li><Link href="/blog" className="hover:text-primary transition-colors">{useTranslations('Header')('blog')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider">{t('services_col')}</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/sellers" className="hover:text-primary transition-colors">{useTranslations('Header')('sellers')}</Link></li>
              <li><Link href="/services" className="hover:text-primary transition-colors">{useTranslations('Header')('services')}</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">{useTranslations('Header')('contact')}</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider">{t('newsletter')}</h4>
            <form className="flex flex-col gap-2">
              <input
                type="email"
                placeholder={t('emailPlaceholder')}
                className="w-full rounded-lg border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              <button className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
                {t('subscribe')}
              </button>
            </form>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t pt-8 md:flex-row">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Lyvo Shop. {t('rights')}
          </p>
          <a 
            href="#top"
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            {t('back_to_top')} <ArrowUp className="h-4 w-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}