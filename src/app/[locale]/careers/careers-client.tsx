'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function CareersClient() {
  const t = useTranslations('Careers');

  return (
    <div className="container mx-auto px-6 py-24">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center mb-20">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">{t('title')}</h1>
        <p className="text-xl text-gray-500 dark:text-zinc-400 max-w-2xl mx-auto">{t('subtitle')}</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="max-w-2xl mx-auto text-center bg-gray-50 dark:bg-zinc-900/50 p-12 rounded-3xl border border-gray-100 dark:border-zinc-800">
        <Briefcase className="h-16 w-16 text-gray-300 dark:text-zinc-600 mx-auto mb-6" />
        <p className="text-lg text-gray-500 dark:text-zinc-400 mb-8">{t('no_jobs')}</p>
        <Button size="lg" className="rounded-full" render={<a href="https://www.linkedin.com" target="_blank" rel="noopener noreferrer" />} nativeButton={false}>
          LinkedIn
        </Button>
      </motion.div>
    </div>
  );
}