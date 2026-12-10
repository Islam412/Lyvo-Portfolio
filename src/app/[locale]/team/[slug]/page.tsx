import { notFound } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { Users, Linkedin, ArrowLeft } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { team } from '@/data/team';

export default async function TeamMemberPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const member = team.find((m) => m.slug === slug);
  
  if (!member) {
    notFound();
  }

  const locale = useLocale();
  const t = useTranslations('Team');

  return (
    <div className="container mx-auto px-6 py-24">
      <Link href="/team" className="inline-flex items-center text-primary hover:underline mb-8">
        <ArrowLeft className="mr-2 h-4 w-4" /> {t('title')}
      </Link>
      
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="flex flex-col md:flex-row gap-12 items-center md:items-start max-w-4xl mx-auto">
        <div className="w-48 h-48 md:w-64 md:h-64 rounded-full overflow-hidden bg-gray-100 dark:bg-zinc-800 flex-shrink-0 relative">
          <Users className="absolute inset-0 m-auto h-24 w-24 text-gray-300 dark:text-zinc-600" />
        </div>
        
        <div className="text-center md:text-start">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-2">
            {locale === 'ar' ? member.name_ar : member.name_en}
          </h1>
          <p className="text-xl text-primary font-medium mb-6">
            {locale === 'ar' ? member.role_ar : member.role_en}
          </p>
          <p className="text-lg text-gray-500 dark:text-zinc-400 leading-relaxed mb-8">
            {locale === 'ar' ? member.bio_ar : member.bio_en}
          </p>
          
          <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-full hover:bg-primary/90 transition-colors">
            <Linkedin className="h-5 w-5" /> LinkedIn
          </a>
        </div>
      </motion.div>
    </div>
  );
}