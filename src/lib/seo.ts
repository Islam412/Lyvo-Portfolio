import { Metadata } from 'next';

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://lyvoeg.com';

export function buildMetadata({
  title,
  description,
  path = '',
  locale = 'ar',
  image = '/og-image.jpg',
}: {
  title: string;
  description: string;
  path?: string;
  locale?: string;
  image?: string;
}): Metadata {
  const url = `${baseUrl}/${locale}${path}`;

  return {
    title: `${title} | Lyvo Shop`,
    description,
    metadataBase: new URL(baseUrl),
    alternates: {
      canonical: url,
      languages: {
        'ar-EG': `${baseUrl}/ar${path}`,
        'en-US': `${baseUrl}/en${path}`,
      },
    },
    openGraph: {
      title: `${title} | Lyvo Shop`,
      description,
      url,
      siteName: 'Lyvo Shop',
      locale: locale === 'ar' ? 'ar_EG' : 'en_US',
      type: 'website',
      images: [{ url: `${baseUrl}${image}`, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | Lyvo Shop`,
      description,
      images: [`${baseUrl}${image}`],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}