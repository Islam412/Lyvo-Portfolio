'use client';

import { useTranslations, useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { resolveSectionIcon } from '@/lib/icon-map';
import type { SectionItemDTO } from '@/lib/sections';

export default function ServicesClient({ items = [] }: { items?: SectionItemDTO[] }) {
  const t = useTranslations('Services');
  const locale = useLocale();

  return (
    <div className="container mx-auto px-6 py-24">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center mb-20">
        <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">{t('title')}</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">{t('subtitle')}</p>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-8">
        {items.map((service, i) => {
          const Icon = resolveSectionIcon(service.icon);
          return (
            <motion.div 
              key={service.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="group bg-card p-10 rounded-3xl shadow-sm border border-border hover:shadow-xl hover:-translate-y-2 transition-all"
            >
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-6 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <Icon className="h-7 w-7" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-4">
                {locale === 'ar' ? service.titleAr : service.titleEn || service.titleAr}
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                {locale === 'ar' ? service.descAr : service.descEn || service.descAr}
              </p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
