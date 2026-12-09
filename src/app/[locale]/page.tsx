import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { ArrowRight, ShoppingBag } from 'lucide-react';

export default function HomePage() {
  const t = useTranslations('Header');

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden">
        {/* خلفية متدرجة (Blur Blobs) */}
        <div className="absolute top-1/4 -left-1/4 h-[400px] w-[400px] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 -right-1/4 h-[400px] w-[400px] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />

        <div className="container relative z-10 mx-auto px-4 text-center">
          <div className="mb-6 inline-flex items-center rounded-full border bg-muted/50 px-3 py-1 text-sm text-muted-foreground backdrop-blur-sm">
            <span className="mr-2 flex h-2 w-2 rounded-full bg-primary animate-pulse" />
            منصة تسوق إلكتروني في مصر
          </div>

          <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
            تسوق بذكاء مع <br className="hidden sm:block" />
            <span className="text-primary">Lyvo Shop</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl">
            اكتشف تجربة تسوق جديدة مع Live Commerce و AR Shopping. آلاف المنتجات في 21 قسم، وتوصيل لكل مصر.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button size="lg" className="h-12 px-8 text-base rounded-full" render={<a href="https://www.lyvoeg.com" target="_blank" rel="noopener noreferrer" />} nativeButton={false}>
              {t('visitWebsite')} <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button size="lg" variant="outline" className="h-12 px-8 text-base rounded-full">
              <ShoppingBag className="mr-2 h-5 w-5" />
              {t('getApp')}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}