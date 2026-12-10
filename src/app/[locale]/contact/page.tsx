import { buildMetadata } from '@/lib/seo';
import ContactClient from './contact-client';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isAr = locale === 'ar';
  return buildMetadata({
    title: isAr ? 'تواصل معنا' : 'Contact Us',
    description: isAr 
      ? 'تواصل مع Lyvo Shop. نحن هنا لمساعدتك في أي استفسار.'
      : 'Contact Lyvo Shop. We are here to help you with any inquiries.',
    path: '/contact',
    locale,
  });
}

export default function ContactPage() {
  return <ContactClient />;
}