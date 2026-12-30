import { notFound } from 'next/navigation';
import { getTranslations, getLocale } from 'next-intl/server';
import { Users, ArrowLeft } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import prisma from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function TeamMemberPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const member = await prisma.teamMember.findFirst({ where: { slug, published: true } });

  if (!member) {
    notFound();
  }

  const locale = await getLocale();
  const t = await getTranslations('Team');

  return (
    <div className="container mx-auto px-6 py-24">
      <Link href="/team" className="inline-flex items-center text-primary hover:underline mb-8">
        <ArrowLeft className="me-2 h-4 w-4 rtl:rotate-180" /> {t('title')}
      </Link>

      <div className="flex flex-col md:flex-row gap-12 items-center md:items-start max-w-4xl mx-auto">
        <div className="w-48 h-48 md:w-64 md:h-64 rounded-full overflow-hidden bg-muted flex-shrink-0 relative">
          {member.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={member.image}
              alt={locale === 'ar' ? member.nameAr : member.nameEn}
              className="h-full w-full object-cover"
            />
          ) : (
            <Users className="absolute inset-0 m-auto h-24 w-24 text-muted-foreground/30" />
          )}
        </div>

        <div className="text-center md:text-start">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-2">
            {locale === 'ar' ? member.nameAr : member.nameEn}
          </h1>
          <p className="text-xl text-primary font-medium mb-6">
            {locale === 'ar' ? member.roleAr : member.roleEn}
          </p>
          <p className="text-lg text-muted-foreground leading-relaxed mb-8">
            {locale === 'ar' ? member.bioAr : member.bioEn}
          </p>

          {member.linkedin ? (
            <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-full hover:bg-primary/90 transition-colors">
              LinkedIn
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
