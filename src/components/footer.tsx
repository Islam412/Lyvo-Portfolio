import {useTranslations} from 'next-intl';
import {Mail, MessageCircle} from 'lucide-react';

export function Footer() {
  const t = useTranslations('Footer');

  return (
    <footer className="border-t bg-muted/30 py-12">
      <div className="container mx-auto grid gap-8 px-4 md:grid-cols-4">
        <div>
          <h3 className="mb-2 font-bold">Lyvo Shop</h3>
          <p className="text-sm text-muted-foreground">
            منصة تسوق إلكتروني في مصر
          </p>
        </div>

        <div>
          <h4 className="mb-2 text-sm font-semibold">{t('newsletter')}</h4>
          <form className="flex gap-2">
            <input
              type="email"
              placeholder={t('emailPlaceholder')}
              className="flex-1 rounded-md border px-3 py-1 text-sm"
            />
            <button className="rounded-md bg-primary px-3 py-1 text-sm text-primary-foreground">
              {t('subscribe')}
            </button>
          </form>
        </div>

        <div className="text-sm">
          <a href="mailto:info@lyvoeg.com" className="flex items-center gap-2 hover:text-primary">
            <Mail className="h-4 w-4" /> info@lyvoeg.com
          </a>
          <a href="https://wa.me/201111004406" className="mt-2 flex items-center gap-2 hover:text-primary">
            <MessageCircle className="h-4 w-4" /> +20 111 100 4406
          </a>
        </div>

        <div className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} Lyvo Shop. {t('rights')}
        </div>
      </div>
    </footer>
  );
}