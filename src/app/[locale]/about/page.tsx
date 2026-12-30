import { buildMetadata } from '@/lib/seo';
import { getSectionItems } from '@/lib/sections';
import AboutClient from './about-client';

export const dynamic = 'force-dynamic';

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

export default async function AboutPage() {
  const items = await getSectionItems('about');
  return <AboutClient items={items} />;
}
