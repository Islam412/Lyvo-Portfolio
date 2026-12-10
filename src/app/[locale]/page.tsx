import { buildMetadata } from '@/lib/seo';
import HomeClient from './home-client';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isAr = locale === 'ar';
  return buildMetadata({
    title: isAr ? 'منصة التسوق الإلكتروني في مصر' : 'E-commerce Platform in Egypt',
    description: isAr 
      ? 'اكتشف آلاف المنتجات على Lyvo Shop. تسوق بذكاء مع Live Commerce، AR Shopping، وتوصيل سريع لكل مصر.'
      : 'Discover thousands of products on Lyvo Shop. Shop smart with Live Commerce, AR Shopping, and fast delivery across Egypt.',
    path: '',
    locale,
  });
}

export default function HomePage() {
  return <HomeClient />;
}