import { buildMetadata } from '@/lib/seo';
import { getPublishedTeam } from '@/lib/team';
import { getSectionItems } from '@/lib/sections';
import HomeClient from './home-client';

export const dynamic = 'force-dynamic';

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

export default async function HomePage() {
  const [members, items] = await Promise.all([getPublishedTeam(), getSectionItems()]);
  return <HomeClient members={members} items={items} />;
}
