'use client';

import { useTranslations, useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { Users } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { TeamMemberDTO } from '@/lib/team';

export default function TeamClient({ members }: { members: TeamMemberDTO[] }) {
  const t = useTranslations('Team');
  const locale = useLocale();

  return (
    <div className="container mx-auto px-6 py-24">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center mb-20">
        <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">{t('title')}</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">{t('subtitle')}</p>
      </motion.div>

      {members.length === 0 ? (
        <p className="text-center text-muted-foreground">{t('placeholder_bio')}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          {members.map((member, i) => (
            <motion.div
              key={member.slug}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
            >
              <Link href={`/team/${member.slug}`} className="group block bg-card p-6 rounded-3xl shadow-sm border border-border text-center hover:shadow-xl hover:-translate-y-2 transition-all">
                <div className="relative w-32 h-32 mx-auto mb-6 rounded-full overflow-hidden bg-muted">
                  {member.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={member.image} alt={locale === 'ar' ? member.nameAr : member.nameEn} className="h-full w-full object-cover" />
                  ) : (
                    <Users className="absolute inset-0 m-auto h-12 w-12 text-muted-foreground/30 group-hover:scale-110 transition-transform" />
                  )}
                </div>
                <h2 className="text-xl font-bold text-foreground">{locale === 'ar' ? member.nameAr : member.nameEn}</h2>
                <p className="text-primary font-medium mb-2">{locale === 'ar' ? member.roleAr : member.roleEn}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
