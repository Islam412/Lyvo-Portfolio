import { buildMetadata } from '@/lib/seo';
import AboutClient from './about-client';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isAr = locale === 'ar';
  return buildMetadata({
    title: isAr ? 'عن الشركة' : 'About Us',
    description: isAr 
      ? 'تعرف على Lyvo Shop، قصتنا، رؤيتنا، ورسالتنا في إعادة تعريف تجربة التسوق في مصر.'
      : 'Learn about Lyvo Shop, our story, vision, and mission to redefine shopping in Egypt.',
    path: '/about',
    locale,
  });
}

export default function AboutPage() {
  return <AboutClient />;
}