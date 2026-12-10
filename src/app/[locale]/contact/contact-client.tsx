'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Mail, MessageCircle, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ContactClient() {
  const t = useTranslations('Contact');

  // ضع رابط الخريطة (Embed URL) هنا
  const mapSrc = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d13812.884152636237!2d31.20885145!3d30.0130557!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x145846dcd5e4db83%3A0x6b2d8e9c3b3c1c0!2sGiza%2C%20Giza%20Governorate%2C%20Egypt!5e0!3m2!1sen!2seg!4v1633000000000!5m2!1sen!2seg";

  return (
    <div className="container mx-auto px-6 py-24">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center mb-20">
        <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">{t('title')}</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">{t('subtitle')}</p>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-12 max-w-6xl mx-auto">
        {/* قسم المعلومات */}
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

          {/* الخريطة */}
          <div className="mt-8 rounded-2xl overflow-hidden border border-border shadow-sm h-[300px]">
            <iframe 
              src={mapSrc}
              width="100%" 
              height="100%" 
              style={{ border: 0 }} 
              allowFullScreen 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
              title="Lyvo Shop Location"
            ></iframe>
          </div>
        </motion.div>

        {/* قسم الفورم */}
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