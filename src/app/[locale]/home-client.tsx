'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { ArrowRight, Smartphone, Sparkles, ShoppingBag, Video, Glasses, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import { AnimatedCounter } from '@/components/ui/animated-counter';

export default function HomeClient() {
  const t = useTranslations('Header');
  const th = useTranslations('Home');

  const fadeUp = {
    hidden: { opacity: 0, y: 60 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.2, delayChildren: 0.1 } }
  };

  return (
    <div className="flex flex-col bg-white dark:bg-zinc-950 antialiased selection:bg-primary/20">
      
      {/* Hero Section */}
      <section className="relative flex min-h-[95vh] items-center justify-center overflow-hidden pt-20">
        
        {/* خلفية شبكية (Grid Pattern) - لمسة تكنولوجية */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none dark:bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)]" />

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
            className="mb-8 inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary backdrop-blur-md"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            {th('badge')}
          </motion.div>
          
          <motion.h1 
            initial="hidden" 
            animate="visible" 
            variants={fadeUp} 
            className="mx-auto max-w-4xl text-5xl font-bold tracking-tight text-gray-900 sm:text-6xl md:text-7xl dark:text-white leading-[1.15]"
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
            className="mx-auto mt-8 max-w-2xl text-xl text-gray-500 dark:text-zinc-400 leading-relaxed"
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
              <Button size="lg" className="h-14 px-10 text-lg rounded-full bg-primary hover:bg-primary/90 text-white transition-all duration-300 w-full sm:w-auto shadow-xl shadow-primary/25 group hover:scale-105" render={<a href="https://www.lyvoeg.com" target="_blank" rel="noopener noreferrer" />} nativeButton={false}>
                {t('visitWebsite')} <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-2" />
              </Button>
            </motion.div>
            
            <Button size="lg" variant="outline" className="h-14 px-10 text-lg rounded-full border-gray-200 hover:bg-gray-50 hover:border-gray-300 dark:border-zinc-800 dark:hover:bg-zinc-900 transition-all duration-300 w-full sm:w-auto hover:scale-105">
              <Smartphone className="mr-2 h-5 w-5" />
              {t('getApp')}
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 bg-gray-50/50 dark:bg-zinc-900/20 border-y border-gray-100 dark:border-zinc-900">
        <div className="container mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <motion.div variants={fadeUp} className="text-center">
              <div className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-2 font-sans tracking-tight">
                +<AnimatedCounter value={22000} duration={4} />
              </div>
              <div className="text-sm md:text-base text-gray-500 dark:text-zinc-400 font-medium">{th('products')}</div>
            </motion.div>
            
            <motion.div variants={fadeUp} className="text-center">
              <div className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-2 font-sans tracking-tight">
                <AnimatedCounter value={21} duration={3} />
              </div>
              <div className="text-sm md:text-base text-gray-500 dark:text-zinc-400 font-medium">{th('categories')}</div>
            </motion.div>
            
            <motion.div variants={fadeUp} className="text-center">
              <div className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-2 font-sans tracking-tight">
                <AnimatedCounter value={2025} duration={4.5} />
              </div>
              <div className="text-sm md:text-base text-gray-500 dark:text-zinc-400 font-medium">{th('founded')}</div>
            </motion.div>
            
            <motion.div variants={fadeUp} className="text-center">
              <div className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-2 font-sans tracking-tight">
                <AnimatedCounter value={100} suffix="%" duration={3.5} />
              </div>
              <div className="text-sm md:text-base text-gray-500 dark:text-zinc-400 font-medium">{th('delivery')}</div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-32">
        <div className="container mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">{th('services_title')}</h2>
            <p className="text-xl text-gray-500 dark:text-zinc-400 max-w-2xl mx-auto">{th('services_subtitle')}</p>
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
                className="group relative overflow-hidden rounded-[2rem] bg-white p-10 shadow-sm border border-gray-100 transition-all hover:shadow-2xl dark:bg-zinc-900 dark:border-zinc-800"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-10 transition-all duration-500 transform group-hover:scale-150">
                  <service.icon className="w-40 h-40 text-primary" />
                </div>
                <div className="relative z-10 mb-8 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/5 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-white group-hover:scale-110">
                  <service.icon className="h-8 w-8" />
                </div>
                <h3 className="relative z-10 mb-4 text-2xl font-bold text-gray-900 dark:text-white">{service.title}</h3>
                <p className="relative z-10 text-gray-500 dark:text-zinc-400 leading-relaxed text-lg">{service.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-32 bg-gray-50 dark:bg-zinc-900/50">
        <div className="container mx-auto px-6 text-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">{th('team_title')}</h2>
            <p className="text-xl text-gray-500 dark:text-zinc-400 mb-16">{th('team_subtitle')}</p>
          </motion.div>
          
          <motion.div 
            initial="hidden" 
            whileInView="visible" 
            viewport={{ once: true }} 
            variants={staggerContainer}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8"
          >
            {[1, 2, 3, 4].map((member, i) => (
              <motion.div 
                key={i} 
                variants={fadeUp} 
                whileHover={{ y: -10, scale: 1.05 }}
                className="group relative overflow-hidden rounded-3xl bg-white p-6 shadow-sm border border-gray-100 dark:bg-zinc-900 dark:border-zinc-800"
              >
                <div className="relative mb-6 aspect-square overflow-hidden rounded-2xl bg-gray-100 dark:bg-zinc-800">
                   <Users className="absolute inset-0 m-auto h-16 w-16 text-gray-300 dark:text-zinc-600 transition-transform duration-500 group-hover:scale-110" />
                </div>
                <h4 className="text-xl font-bold text-gray-900 dark:text-white">{th('team_placeholder_name')}</h4>
                <p className="text-primary font-medium">{th('team_placeholder_role')}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

    </div>
  );
}