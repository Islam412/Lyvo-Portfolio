'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { ShoppingBag, Video, Glasses, Sparkles, BookOpen, Store } from 'lucide-react';

export default function ServicesClient() {
  const t = useTranslations('Services');

  const services = [
    { icon: ShoppingBag, title: t('marketplace_title'), desc: t('marketplace_desc') },
    { icon: Video, title: t('live_title'), desc: t('live_desc') },
    { icon: Glasses, title: t('ar_title'), desc: t('ar_desc') },
    { icon: Sparkles, title: t('ai_title'), desc: t('ai_desc') },
    { icon: BookOpen, title: t('story_title'), desc: t('story_desc') },
    { icon: Store, title: t('seller_title'), desc: t('seller_desc') },
  ];

  return (
    <div className="container mx-auto px-6 py-24">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center mb-20">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">{t('title')}</h1>
        <p className="text-xl text-gray-500 dark:text-zinc-400 max-w-2xl mx-auto">{t('subtitle')}</p>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-8">
        {services.map((service, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
            className="group bg-white dark:bg-zinc-900 p-10 rounded-3xl shadow-sm border border-gray-100 dark:border-zinc-800 hover:shadow-xl hover:-translate-y-2 transition-all"
          >
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
              <service.icon className="h-7 w-7" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{service.title}</h2>
            <p className="text-gray-500 dark:text-zinc-400 leading-relaxed">{service.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}