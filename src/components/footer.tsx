// src/components/footer.tsx
'use client';

import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Mail, MessageCircle, ArrowUp, Apple, Play } from 'lucide-react';
import Image from 'next/image'; // استيراد مكون الصورة
import { useSiteConfig } from '@/components/site-config-provider';

// أيقونات سوشيال ميديا يدوية (SVG)
const LinkedInIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
);
const InstagramIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
);
const FacebookIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
);
const TikTokIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>
);

export function Footer() {
  const t = useTranslations('Footer');
  const th = useTranslations('Header');
  const locale = useLocale();
  const config = useSiteConfig();

  const isAr = locale === 'ar';
  const copyright = isAr ? config.copyrightTextAr : config.copyrightTextEn;
  const developersTitle = isAr ? config.developersTitleAr : config.developersTitleEn;
  const dev1Name = isAr ? config.developer1NameAr : config.developer1NameEn;
  const dev2Name = isAr ? config.developer2NameAr : config.developer2NameEn;
  const developers = [
    { name: dev1Name, url: config.developer1Url },
    { name: dev2Name, url: config.developer2Url },
  ].filter((dev) => dev.name);

  return (
    <footer className="relative border-t border-white/5 bg-background pt-20 pb-8 overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="container mx-auto px-6 relative z-10">
        <div className="grid gap-12 lg:grid-cols-12">
          
          <div className="lg:col-span-4 space-y-6">
            {/* اللوجو */}
            <Link href="/" className="flex items-center gap-2">
              {config.logoUrl ? (
                <Image
                  src={config.logoUrl}
                  alt={`${config.brandName} Logo`}
                  width={140}
                  height={45}
                  className="w-28 h-auto object-contain"
                />
              ) : (
                <span className="text-2xl font-bold text-primary">{config.brandName}</span>
              )}
            </Link>
            
            <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">{t('company_desc')}</p>
            
            <div className="flex items-center gap-3 pt-2">
              <a href={config.socialLinkedin || '#'} aria-label="LinkedIn" className="p-2 rounded-full bg-white/5 hover:bg-[#0077b5]/20 hover:text-[#0077b5] transition-all"><LinkedInIcon /></a>
              <a href={config.socialInstagram || '#'} aria-label="Instagram" className="p-2 rounded-full bg-white/5 hover:bg-[#E1306C]/20 hover:text-[#E1306C] transition-all"><InstagramIcon /></a>
              <a href={config.socialFacebook || '#'} aria-label="Facebook" className="p-2 rounded-full bg-white/5 hover:bg-[#1877F2]/20 hover:text-[#1877F2] transition-all"><FacebookIcon /></a>
              <a href={config.socialTiktok || '#'} aria-label="TikTok" className="p-2 rounded-full bg-white/5 hover:bg-white/20 hover:text-white transition-all"><TikTokIcon /></a>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h4 className="mb-6 text-sm font-bold uppercase tracking-wider">{t('company_col')}</h4>
            <ul className="space-y-4 text-sm text-muted-foreground">
              <li><Link href="/about" className="hover:text-primary transition-colors">{th('about')}</Link></li>
              <li><Link href="/careers" className="hover:text-primary transition-colors">{th('careers')}</Link></li>
              <li><Link href="/blog" className="hover:text-primary transition-colors">{t('blog')}</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="mb-6 text-sm font-bold uppercase tracking-wider">{t('services_col')}</h4>
            <ul className="space-y-4 text-sm text-muted-foreground">
              <li><Link href="/sellers" className="hover:text-primary transition-colors">{th('sellers')}</Link></li>
              <li><Link href="/services" className="hover:text-primary transition-colors">{th('services')}</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">{th('contact')}</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-8">
            <div>
              <h4 className="mb-4 text-sm font-bold uppercase tracking-wider">{t('download_app')}</h4>
              <div className="flex flex-col gap-3">
                <a href={config.appGooglePlayUrl || '#'} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl px-4 py-3 transition-all group">
                  <Play className="h-5 w-5 group-hover:text-primary transition-colors" />
                  <div className="text-start"><p className="text-[10px] text-muted-foreground uppercase">{t('get_it_on')}</p><p className="text-sm font-semibold">{t('google_play')}</p></div>
                </a>
                <a href={config.appStoreUrl || '#'} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl px-4 py-3 transition-all group">
                  <Apple className="h-5 w-5 group-hover:text-primary transition-colors" />
                  <div className="text-start"><p className="text-[10px] text-muted-foreground uppercase">{t('download_on')}</p><p className="text-sm font-semibold">{t('app_store')}</p></div>
                </a>
              </div>
            </div>
            <div>
              <h4 className="mb-4 text-sm font-bold uppercase tracking-wider">{t('newsletter')}</h4>
              <form className="flex flex-col gap-3">
                <input type="email" placeholder={t('emailPlaceholder')} className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all" />
                <button className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-all shadow-lg shadow-primary/20">{t('subscribe')}</button>
              </form>
            </div>
          </div>
        </div>
        
        <div className="mt-20 flex flex-col items-center justify-between gap-4 border-t border-white/5 pt-8 md:flex-row">
          <div className="flex flex-col items-center gap-2 text-center md:items-start md:text-start">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} {copyright || t('rights')}
            </p>
            {developers.length > 0 ? (
              <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-muted-foreground md:justify-start">
                <span>{developersTitle}:</span>
                {developers.map((dev, index) => (
                  <span key={dev.url + dev.name} className="inline-flex items-center gap-2">
                    {index > 0 ? <span className="text-muted-foreground/50">·</span> : null}
                    {dev.url ? (
                      <a
                        href={dev.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-foreground/80 underline-offset-4 transition-colors hover:text-primary hover:underline"
                      >
                        {dev.name}
                      </a>
                    ) : (
                      <span>{dev.name}</span>
                    )}
                  </span>
                ))}
              </p>
            ) : null}
          </div>
          <a href="#top" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">{t('back_to_top')} <ArrowUp className="h-4 w-4" /></a>
        </div>
      </div>
    </footer>
  );
}