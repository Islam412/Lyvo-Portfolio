'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ThemeToggle } from './theme-toggle';
import { LanguageSwitcher } from './language-switcher';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export function Header() {
  const t = useTranslations('Header');

  return (
    <motion.header 
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="sticky top-0 z-50 w-full border-b border-white/5 bg-background/60 backdrop-blur-2xl supports-[backdrop-filter]:bg-background/60"
    >
      <div className="container mx-auto flex h-20 items-center justify-between px-6">
        
        {/* اللوجو */}
        <Link href="/" className="flex items-center gap-2 text-2xl font-bold group">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-blue-600 text-white shadow-lg shadow-primary/30 transition-transform group-hover:scale-110">
            <Sparkles className="h-5 w-5" /> {/* يمكنك استبدالها بصورة اللوجو */}
          </div>
          <span className="bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent tracking-tight">
            Lyvo Shop
          </span>
        </Link>

        {/* الروابط */}
        <nav className="hidden items-center gap-8 md:flex">
          {['about', 'services', 'team', 'sellers', 'contact'].map((item) => (
            <Link key={item} href={`/${item}`} className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary relative group">
              {t(item)}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full"></span>
            </Link>
          ))}
        </nav>

        {/* الأدوات */}
        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <ThemeToggle />
          <Button
            size="sm"
            className="hidden rounded-full px-6 sm:flex bg-primary hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 hover:scale-105"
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