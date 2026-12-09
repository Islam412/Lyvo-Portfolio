import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ThemeToggle } from './theme-toggle';
import { LanguageSwitcher } from './language-switcher';
import { Button } from '@/components/ui/button';

export function Header() {
  const t = useTranslations('Header');

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/60 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-8">
        
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 text-xl font-bold text-primary">
          <span className="bg-primary text-primary-foreground px-2 py-0.5 rounded-md">L</span>
          Lyvo Shop
        </Link>

        {/* Navigation */}
        <nav className="hidden items-center gap-8 md:flex">
          {['about', 'services', 'team', 'sellers', 'contact'].map((item) => (
            <Link key={item} href={`/${item}`} className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
              {t(item)}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <ThemeToggle />
          <Button
            size="sm"
            className="hidden rounded-full sm:flex"
            render={
              <a href="https://www.lyvoeg.com" target="_blank" rel="noopener noreferrer" />
            }
            nativeButton={false}
          >
            {t('visitWebsite')}
          </Button>
        </div>
      </div>
    </header>
  );
}