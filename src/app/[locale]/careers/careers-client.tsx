'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSiteConfig } from '@/components/site-config-provider';

export default function CareersClient() {
  const t = useTranslations('Careers');
  const config = useSiteConfig();

  return (
    <div className="container mx-auto px-6 py-24">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center mb-20">
        <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">{t('title')}</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">{t('subtitle')}</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="max-w-2xl mx-auto text-center bg-card p-12 rounded-3xl border border-border">
        <Briefcase className="h-16 w-16 text-muted-foreground/30 mx-auto mb-6" />
        <p className="text-lg text-muted-foreground mb-8">{t('no_jobs')}</p>
        <Button size="lg" className="rounded-full" render={<a href={config.linkedinCareersUrl || '#'} target="_blank" rel="noopener noreferrer" />} nativeButton={false}>
          LinkedIn
        </Button>
      </motion.div>
    </div>
  );
}