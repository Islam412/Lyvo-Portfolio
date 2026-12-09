import {useTranslations} from 'next-intl';

export default function HomePage() {
  const t = useTranslations('Header');

  return (
    <div className="container mx-auto px-4 py-20 text-center">
      <h1 className="text-4xl font-bold">Lyvo Shop</h1>
      <p className="mt-4 text-muted-foreground">{t('visitWebsite')}</p>
    </div>
  );
}