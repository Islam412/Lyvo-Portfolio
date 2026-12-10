'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ThemeToggle } from './theme-toggle';
import { LanguageSwitcher } from './language-switcher';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

export function Header() {
  const t = useTranslations('Header');

  return (
    <motion.header 
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="sticky top-0 z-50 w-full border-b border-gray-100/50 bg-white/70 backdrop-blur-xl dark:border-zinc-800/50 dark:bg-zinc-950/70"
    >
      <div className="container mx-auto flex h-20 items-center justify-between px-6">
        
        {/* اللوجو المحسن */}
        <Link href="/" className="flex items-center gap-2 text-2xl font-bold">
          <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-blue-600 text-white shadow-lg shadow-primary/30">
            L
          </span>
          <span className="bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-zinc-400 bg-clip-text text-transparent">
            Lyvo Shop
          </span>
        </Link>

        {/* روابط التنقل */}
        <nav className="hidden items-center gap-8 md:flex">
          {['about', 'services', 'team', 'sellers', 'contact'].map((item) => (
            <Link key={item} href={`/${item}`} className="text-sm font-medium text-gray-500 transition-colors hover:text-primary dark:text-gray-400">
              {t(item)}
            </Link>
          ))}
        </nav>

        {/* الأزرار والأدوات */}
        <div className="flex items-center gap-4">
          <LanguageSwitcher />
          <ThemeToggle />
          <Button
            size="sm"
            className="hidden rounded-full px-6 sm:flex bg-primary hover:bg-primary/90 transition-all shadow-lg shadow-primary/25"
            render={<a href="https://www.lyvoeg.com" target="_blank" rel="noopener noreferrer" />}
            nativeButton={false}
          >
            {t('visitWebsite')}
          </Button>
        </div>
      </div>
    </motion.header>
  );
}