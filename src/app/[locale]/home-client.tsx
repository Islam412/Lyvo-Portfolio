// src/app/[locale]/home-client.tsx
'use client';

import { useTranslations, useLocale } from 'next-intl';
import { Button } from '@/components/ui/button';
import { ArrowRight, Smartphone, Sparkles, ShoppingBag, Video, Glasses, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { AnimatedCounter } from '@/components/ui/animated-counter';
import { Link } from '@/i18n/navigation';
import { useSiteConfig } from '@/components/site-config-provider';
import type { TeamMemberDTO } from '@/lib/team';

export default function HomeClient({ members = [] }: { members?: TeamMemberDTO[] }) {
  const t = useTranslations('Header');
  const th = useTranslations('Home');
  const locale = useLocale();
  const config = useSiteConfig();

  const fadeUp: Variants = {
    hidden: { opacity: 0, y: 60 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: 'easeInOut' } }
  };

  const staggerContainer: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.2, delayChildren: 0.1 } }
  };

  return (
    <div className="flex flex-col bg-background antialiased selection:bg-primary/20 relative overflow-hidden">
      
      {/* ====== التأثيرات الضوئية والخلفيات ====== */}
      
      {/* 1. وهج متحرك (Glowing Orb) بيلف ببطء */}
      <motion.div 
        animate={{ rotate: 360 }} 
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1200px] h-[1200px] pointer-events-none -z-10"
      >
        <div className="absolute top-0 left-1/2 w-[400px] h-[400px] bg-primary/30 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 right-1/2 w-[400px] h-[400px] bg-blue-500/20 rounded-full blur-[100px]" />
      </motion.div>

      {/* 2. شعاع ضوئي بيمشي (Light Beam) */}
      <motion.div 
        animate={{ 
          x: ['-100%', '200%'],
          opacity: [0, 0.6, 0]
        }} 
        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        className="absolute top-0 left-0 w-[50%] h-full bg-gradient-to-r from-transparent via-primary/10 to-transparent skew-x-[-20deg] pointer-events-none -z-10" 
      />

      {/* Hero Section */}
      <section className="relative flex min-h-[95vh] items-center justify-center overflow-hidden pt-20 z-10">
        
        {/* خلفيات متحركة (Blur Blobs) */}
        <motion.div 
          animate={{ x: [0, 60, 0], y: [0, -60, 0], scale: [1, 1.1, 1] }} 
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[140px] pointer-events-none" 
        />
        <motion.div 
          animate={{ x: [0, -60, 0], y: [0, 60, 0], scale: [1, 1.2, 1] }} 
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" 
        />
        
        <div className="container relative z-10 mx-auto px-6 text-center">
          <motion.div 
            initial="hidden" 
            animate="visible" 
            variants={fadeUp}
            className="mb-8 inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary backdrop-blur-md"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            {th('badge')}
          </motion.div>
          
          <motion.h1 
            initial="hidden" 
            animate="visible" 
            variants={fadeUp} 
            className="mx-auto max-w-4xl text-5xl font-bold tracking-tight text-foreground sm:text-6xl md:text-7xl leading-[1.15]"
          >
            {th('hero_title_1')} <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-blue-500 to-indigo-500">
              {th('hero_title_2')}
            </span>
          </motion.h1>
          
          <motion.p 
            initial="hidden" 
            animate="visible" 
            variants={fadeUp} 
            className="mx-auto mt-8 max-w-2xl text-xl text-muted-foreground leading-relaxed"
          >
            {th('hero_desc')}
          </motion.p>
          
          <motion.div 
            initial="hidden" 
            animate="visible" 
            variants={fadeUp} 
            className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <Button size="lg" className="h-14 px-10 text-lg rounded-full bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-300 w-full sm:w-auto shadow-xl shadow-primary/25 group hover:scale-105" render={<a href={config.heroPrimaryCtaUrl || config.websiteUrl || '#'} target="_blank" rel="noopener noreferrer" />} nativeButton={false}>
                {t('visitWebsite')} <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-2" />
              </Button>
            </motion.div>
            
            <Button size="lg" variant="outline" className="h-14 px-10 text-lg rounded-full border-border hover:bg-accent transition-all duration-300 w-full sm:w-auto hover:scale-105" render={<a href={config.appGooglePlayUrl || '#'} target="_blank" rel="noopener noreferrer" />} nativeButton={false}>
              <Smartphone className="mr-2 h-5 w-5" />
              {t('getApp')}
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 bg-muted/30 border-y border-border relative z-10">
        <div className="container mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <motion.div variants={fadeUp} className="text-center">
              <div className="text-5xl md:text-6xl font-bold text-foreground mb-2 font-sans tracking-tight">
                +<AnimatedCounter value={22000} duration={4} />
              </div>
              <div className="text-sm md:text-base text-muted-foreground font-medium">{th('products')}</div>
            </motion.div>
            
            <motion.div variants={fadeUp} className="text-center">
              <div className="text-5xl md:text-6xl font-bold text-foreground mb-2 font-sans tracking-tight">
                <AnimatedCounter value={21} duration={3} />
              </div>
              <div className="text-sm md:text-base text-muted-foreground font-medium">{th('categories')}</div>
            </motion.div>
            
            <motion.div variants={fadeUp} className="text-center">
              <div className="text-5xl md:text-6xl font-bold text-foreground mb-2 font-sans tracking-tight">
                <AnimatedCounter value={2025} duration={4.5} />
              </div>
              <div className="text-sm md:text-base text-muted-foreground font-medium">{th('founded')}</div>
            </motion.div>
            
            <motion.div variants={fadeUp} className="text-center">
              <div className="text-5xl md:text-6xl font-bold text-foreground mb-2 font-sans tracking-tight">
                <AnimatedCounter value={100} suffix="%" duration={3.5} />
              </div>
              <div className="text-sm md:text-base text-muted-foreground font-medium">{th('delivery')}</div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-32 relative z-10">
        <div className="container mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">{th('services_title')}</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">{th('services_subtitle')}</p>
          </motion.div>
          
          <motion.div 
            initial="hidden" 
            whileInView="visible" 
            viewport={{ once: true }} 
            variants={staggerContainer}
            className="grid gap-8 md:grid-cols-3"
          >
            {[
              { icon: ShoppingBag, title: th('service_1_title'), desc: th('service_1_desc') },
              { icon: Video, title: th('service_2_title'), desc: th('service_2_desc') },
              { icon: Glasses, title: th('service_3_title'), desc: th('service_3_desc') },
            ].map((service, i) => (
              <motion.div 
                key={i} 
                variants={fadeUp}
                whileHover={{ y: -15, scale: 1.03, rotateX: 5, rotateY: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="group relative overflow-hidden rounded-[2rem] bg-card p-10 shadow-sm border border-border transition-all hover:shadow-2xl"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-10 transition-all duration-500 transform group-hover:scale-150">
                  <service.icon className="w-40 h-40 text-primary" />
                </div>
                <div className="relative z-10 mb-8 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground group-hover:scale-110">
                  <service.icon className="h-8 w-8" />
                </div>
                <h3 className="relative z-10 mb-4 text-2xl font-bold text-foreground">{service.title}</h3>
                <p className="relative z-10 text-muted-foreground leading-relaxed text-lg">{service.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-32 bg-muted/20 relative z-10">
        <div className="container mx-auto px-6 text-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">{th('team_title')}</h2>
            <p className="text-xl text-muted-foreground mb-16">{th('team_subtitle')}</p>
          </motion.div>
          
          <motion.div 
            initial="hidden" 
            whileInView="visible" 
            viewport={{ once: true }} 
            variants={staggerContainer}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8"
          >
            {(members.length > 0
              ? members.slice(0, 4)
              : [null, null, null, null]
            ).map((member, i) => (
              <motion.div
                key={member?.id ?? i}
                variants={fadeUp}
                whileHover={{ y: -10, scale: 1.05 }}
                className="group relative overflow-hidden rounded-3xl bg-card p-6 shadow-sm border border-border"
              >
                {member ? (
                  <Link href={`/team/${member.slug}`} className="block">
                    <div className="relative mb-6 aspect-square overflow-hidden rounded-2xl bg-muted">
                      {member.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={member.image}
                          alt={locale === 'ar' ? member.nameAr : member.nameEn}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <Users className="absolute inset-0 m-auto h-16 w-16 text-muted-foreground/30 transition-transform duration-500 group-hover:scale-110" />
                      )}
                    </div>
                    <h4 className="text-xl font-bold text-foreground">
                      {locale === 'ar' ? member.nameAr : member.nameEn}
                    </h4>
                    <p className="text-primary font-medium">
                      {locale === 'ar' ? member.roleAr : member.roleEn}
                    </p>
                  </Link>
                ) : (
                  <>
                    <div className="relative mb-6 aspect-square overflow-hidden rounded-2xl bg-muted">
                      <Users className="absolute inset-0 m-auto h-16 w-16 text-muted-foreground/30 transition-transform duration-500 group-hover:scale-110" />
                    </div>
                    <h4 className="text-xl font-bold text-foreground">{th('team_placeholder_name')}</h4>
                    <p className="text-primary font-medium">{th('team_placeholder_role')}</p>
                  </>
                )}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

    </div>
  );
}