import { buildMetadata } from '@/lib/seo';
import TeamClient from './team-client';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isAr = locale === 'ar';
  return buildMetadata({
    title: isAr ? 'فريقنا' : 'Our Team',
    description: isAr 
      ? 'تعرف على العقول التي تقف وراء نجاح Lyvo Shop.'
      : 'Meet the minds behind Lyvo Shop\'s success.',
    path: '/team',
    locale,
  });
}

export default function TeamPage() {
  return <TeamClient />;
}