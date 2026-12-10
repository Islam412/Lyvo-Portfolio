import { buildMetadata } from '@/lib/seo';
import CareersClient from './careers-client';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isAr = locale === 'ar';
  return buildMetadata({
    title: isAr ? 'الوظائف' : 'Careers',
    description: isAr 
      ? 'انضم إلى فريق Lyvo Shop وكن جزءاً من مستقبل التجارة الإلكترونية في مصر.'
      : 'Join the Lyvo Shop team and be part of the future of e-commerce in Egypt.',
    path: '/careers',
    locale,
  });
}

export default function CareersPage() {
  return <CareersClient />;
}