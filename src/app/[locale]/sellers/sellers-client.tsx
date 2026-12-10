'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SellersClient() {
  const t = useTranslations('Sellers');

  return (
    <div className="container mx-auto px-6 py-24">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center mb-20">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">{t('title')}</h1>
        <p className="text-xl text-gray-500 dark:text-zinc-400 max-w-2xl mx-auto">{t('subtitle')}</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold mb-6 text-center">{t('benefits')}</h2>
        <div className="space-y-4 mb-10">
          {[
            "وصول لآلاف العملاء المحتملين",
            "لوحة تحكم سهلة لإدارة منتجاتك",
            "دعم فني على مدار الساعة",
            "حلول دفع آمنة وسريعة"
          ].map((benefit, i) => (
            <div key={i} className="flex items-center gap-3 bg-gray-50 dark:bg-zinc-900 p-4 rounded-xl">
              <CheckCircle2 className="h-6 w-6 text-green-500" />
              <span className="text-gray-700 dark:text-zinc-300">{benefit}</span>
            </div>
          ))}
        </div>
        <Button size="lg" className="w-full h-14 rounded-full text-lg">{t('register')}</Button>
      </motion.div>
    </div>
  );
}