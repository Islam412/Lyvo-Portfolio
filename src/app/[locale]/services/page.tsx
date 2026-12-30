// src/app/[locale]/services/page.tsx
import { buildMetadata } from '@/lib/seo';
import { getSectionItems } from '@/lib/sections';
import ServicesClient from './services-client';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isAr = locale === 'ar';
  return buildMetadata({
    title: isAr ? 'خدماتنا' : 'Our Services',
    description: isAr 
      ? 'اكتشف خدمات Lyvo Shop: Marketplace, Live Commerce, AR Shopping, AI Image Search، والمزيد.'
      : 'Discover Lyvo Shop services: Marketplace, Live Commerce, AR Shopping, AI Image Search, and more.',
    path: '/services',
    locale,
  });
}

export default async function ServicesPage() {
  const items = await getSectionItems('services');
  return <ServicesClient items={items} />;
}
