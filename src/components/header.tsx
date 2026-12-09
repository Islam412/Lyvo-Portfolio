import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {ThemeToggle} from './theme-toggle';
import {LanguageSwitcher} from './language-switcher';
import {Button} from '@/components/ui/button';

export function Header() {
  const t = useTranslations('Header');

  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="text-xl font-bold">
          Lyvo
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/about" className="text-sm hover:text-primary">{t('about')}</Link>
          <Link href="/services" className="text-sm hover:text-primary">{t('services')}</Link>
          <Link href="/team" className="text-sm hover:text-primary">{t('team')}</Link>
          <Link href="/sellers" className="text-sm hover:text-primary">{t('sellers')}</Link>
          <Link href="/contact" className="text-sm hover:text-primary">{t('contact')}</Link>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
          <Button size="sm" asChild>
            <a href="https://www.lyvoeg.com" target="_blank" rel="noopener noreferrer">
              {t('visitWebsite')}
            </a>
          </Button>
        </div>
      </div>
    </header>
  );
}