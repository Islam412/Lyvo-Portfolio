import { buildMetadata } from '@/lib/seo';
import SellersClient from './sellers-client';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isAr = locale === 'ar';
  return buildMetadata({
    title: isAr ? 'انضم كبائع' : 'Become a Seller',
    description: isAr 
      ? 'ابدأ البيع على Lyvo Shop واوصل لآلاف العملاء في مصر.'
      : 'Start selling on Lyvo Shop and reach thousands of customers in Egypt.',
    path: '/sellers',
    locale,
  });
}

export default function SellersPage() {
  return <SellersClient />;
}