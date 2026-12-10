// src/app/[locale]/services/page.tsx
import { buildMetadata } from '@/lib/seo';
import ServicesClient from './services-client';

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

export default function ServicesPage() {
  return <ServicesClient />;
}