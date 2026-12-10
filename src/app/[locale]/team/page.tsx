import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Users } from 'lucide-react';

export default function TeamPage() {
  const t = useTranslations('Team');

  return (
    <div className="container mx-auto px-6 py-24">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center mb-20">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">{t('title')}</h1>
        <p className="text-xl text-gray-500 dark:text-zinc-400 max-w-2xl mx-auto">{t('subtitle')}</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
        {[1, 2, 3, 4].map((member, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
            className="group bg-white dark:bg-zinc-900 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-zinc-800 text-center"
          >
            <div className="relative w-32 h-32 mx-auto mb-6 rounded-full overflow-hidden bg-gray-100 dark:bg-zinc-800">
              <Users className="absolute inset-0 m-auto h-12 w-12 text-gray-300 dark:text-zinc-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{t('placeholder_name')}</h2>
            <p className="text-primary font-medium mb-2">{t('placeholder_role')}</p>
            <p className="text-sm text-gray-500 dark:text-zinc-400">{t('placeholder_bio')}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}