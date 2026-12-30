'use client';

import { useTranslations, useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSiteConfig } from '@/components/site-config-provider';
import type { SectionItemDTO } from '@/lib/sections';

export default function SellersClient({ items = [] }: { items?: SectionItemDTO[] }) {
  const t = useTranslations('Sellers');
  const locale = useLocale();
  const config = useSiteConfig();

  return (
    <div className="container mx-auto px-6 py-24">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center mb-20">
        <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">{t('title')}</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">{t('subtitle')}</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold mb-6 text-center text-foreground">{t('benefits')}</h2>
        <div className="space-y-4 mb-10">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-3 bg-card p-4 rounded-xl border border-border">
              <CheckCircle2 className="h-6 w-6 shrink-0 text-green-500" />
              <span className="text-foreground">{locale === 'ar' ? item.titleAr : item.titleEn || item.titleAr}</span>
            </div>
          ))}
          {items.length === 0 ? (
            <p className="text-center text-muted-foreground">{t('benefits')}</p>
          ) : null}
        </div>
        <Button size="lg" className="w-full h-14 rounded-full text-lg" render={<a href={config.sellerRegisterUrl || '#'} />} nativeButton={false}>{t('register')}</Button>
      </motion.div>
    </div>
  );
}
