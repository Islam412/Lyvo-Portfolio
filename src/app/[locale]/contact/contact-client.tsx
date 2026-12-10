'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Mail, MessageCircle, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ContactClient() {
  const t = useTranslations('Contact');

  return (
    <div className="container mx-auto px-6 py-24">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center mb-20">
        <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">{t('title')}</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">{t('subtitle')}</p>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="space-y-6">
          <div className="flex items-center gap-4 bg-card p-6 rounded-2xl border border-border">
            <div className="bg-primary/10 p-3 rounded-xl text-primary"><Mail className="h-6 w-6" /></div>
            <div>
              <p className="font-semibold text-foreground">{t('email')}</p>
              <a href="mailto:info@lyvoeg.com" className="text-muted-foreground hover:text-primary">info@lyvoeg.com</a>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-card p-6 rounded-2xl border border-border">
            <div className="bg-primary/10 p-3 rounded-xl text-primary"><MessageCircle className="h-6 w-6" /></div>
            <div>
              <p className="font-semibold text-foreground">{t('whatsapp')}</p>
              <a href="https://wa.me/201111004406" target="_blank" className="text-muted-foreground hover:text-primary">+20 111 100 4406</a>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-card p-6 rounded-2xl border border-border">
            <div className="bg-primary/10 p-3 rounded-xl text-primary"><MapPin className="h-6 w-6" /></div>
            <div>
              <p className="font-semibold text-foreground">{t('address')}</p>
              <p className="text-muted-foreground">Giza, Egypt</p>
            </div>
          </div>
        </motion.div>

        <motion.form initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="space-y-4 bg-card p-8 rounded-3xl border border-border shadow-sm">
          <div>
            <label className="block text-sm font-medium mb-2 text-foreground">{t('name')}</label>
            <input type="text" className="w-full rounded-lg border border-input bg-background px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2 text-foreground">{t('email')}</label>
            <input type="email" className="w-full rounded-lg border border-input bg-background px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2 text-foreground">{t('message')}</label>
            <textarea rows={4} className="w-full rounded-lg border border-input bg-background px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50"></textarea>
          </div>
          <Button className="w-full h-12 rounded-xl">{t('send')}</Button>
        </motion.form>
      </div>
    </div>
  );
}