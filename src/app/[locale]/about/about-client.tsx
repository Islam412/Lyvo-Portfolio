// src/app/[locale]/about/about-client.tsx
'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Target, Eye, Rocket } from 'lucide-react';

export default function AboutClient() {
  const t = useTranslations('About');

  return (
    <div className="container mx-auto px-6 py-24">
      <motion.div 
        initial={{ opacity: 0, y: 30 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.6 }}
        className="text-center mb-20"
      >
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">{t('title')}</h1>
        <p className="text-xl text-gray-500 dark:text-zinc-400 max-w-2xl mx-auto">{t('subtitle')}</p>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-8">
        {[
          { icon: Rocket, title: t('story_title'), desc: t('story_desc') },
          { icon: Eye, title: t('vision_title'), desc: t('vision_desc') },
          { icon: Target, title: t('mission_title'), desc: t('mission_desc') },
        ].map((item, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.2, duration: 0.6 }}
            className="bg-white dark:bg-zinc-900 p-10 rounded-3xl shadow-sm border border-gray-100 dark:border-zinc-800"
          >
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-6">
              <item.icon className="h-7 w-7" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{item.title}</h2>
            <p className="text-gray-500 dark:text-zinc-400 leading-relaxed">{item.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}