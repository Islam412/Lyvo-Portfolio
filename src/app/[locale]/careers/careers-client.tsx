'use client';

import { useTranslations, useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { Briefcase, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSiteConfig } from '@/components/site-config-provider';
import type { SectionItemDTO } from '@/lib/sections';

export default function CareersClient({ jobs = [] }: { jobs?: SectionItemDTO[] }) {
  const t = useTranslations('Careers');
  const locale = useLocale();
  const config = useSiteConfig();

  return (
    <div className="container mx-auto px-6 py-24">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center mb-20">
        <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">{t('title')}</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">{t('subtitle')}</p>
      </motion.div>

      {jobs.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="max-w-2xl mx-auto text-center bg-card p-12 rounded-3xl border border-border">
          <Briefcase className="h-16 w-16 text-muted-foreground/30 mx-auto mb-6" />
          <p className="text-lg text-muted-foreground mb-8">{t('no_jobs')}</p>
          <Button size="lg" className="rounded-full" render={<a href={config.linkedinCareersUrl || '#'} target="_blank" rel="noopener noreferrer" />} nativeButton={false}>
            LinkedIn
          </Button>
        </motion.div>
      ) : (
        <div className="max-w-4xl mx-auto grid gap-6">
          {jobs.map((job, i) => (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="bg-card p-8 rounded-3xl border border-border flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  {locale === 'ar' ? job.titleAr : job.titleEn || job.titleAr}
                </h2>
                {(job.metaAr || job.metaEn) ? (
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-primary font-medium">
                    <MapPin className="h-4 w-4" />
                    {locale === 'ar' ? job.metaAr : job.metaEn || job.metaAr}
                  </p>
                ) : null}
                <p className="mt-3 text-muted-foreground leading-relaxed">
                  {locale === 'ar' ? job.descAr : job.descEn || job.descAr}
                </p>
              </div>
              <Button
                className="rounded-full shrink-0"
                render={<a href={job.link || config.linkedinCareersUrl || '#'} target="_blank" rel="noopener noreferrer" />}
                nativeButton={false}
              >
                {t('apply')}
              </Button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
