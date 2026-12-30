// src/app/[locale]/sellers/page.tsx
import { buildMetadata } from '@/lib/seo';
import { getSectionItems } from '@/lib/sections';
import SellersClient from './sellers-client';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isAr = locale === 'ar';
  return buildMetadata({
    title: isAr ? 'انضم كبائع' : 'Become a Seller',
    description: isAr
      ? 'ابدأ البيع على Lyvo Shop واوصل لآلاف العملاء.'
      : 'Start selling on Lyvo Shop and reach thousands of customers.',
    path: '/sellers',
    locale,
  });
}

export default async function SellersPage() {
  const items = await getSectionItems('seller_benefits');
  return <SellersClient items={items} />;
}
