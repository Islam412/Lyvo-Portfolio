'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { Mail, MessageCircle, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSiteConfig } from '@/components/site-config-provider';

export default function ContactClient() {
  const t = useTranslations('Contact');
  const locale = useLocale();
  const config = useSiteConfig();

  const mapSrc = config.mapEmbedUrl;
  const address = locale === 'ar' ? config.addressAr : config.addressEn;

  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sent' | 'error'>('idle');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setStatus('idle');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, locale }),
      });
      if (!res.ok) {
        setStatus('error');
        return;
      }
      setStatus('sent');
      setForm({ name: '', email: '', message: '' });
    } catch {
      setStatus('error');
    } finally {
      setSending(false);
    }
  }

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
              <a href={`mailto:${config.contactEmail}`} className="text-muted-foreground hover:text-primary">{config.contactEmail}</a>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-card p-6 rounded-2xl border border-border">
            <div className="bg-primary/10 p-3 rounded-xl text-primary"><MessageCircle className="h-6 w-6" /></div>
            <div>
              <p className="font-semibold text-foreground">{t('whatsapp')}</p>
              <a href={`https://wa.me/${config.whatsappNumber.replace(/\D/g, '')}`} target="_blank" className="text-muted-foreground hover:text-primary">{config.contactPhone}</a>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-card p-6 rounded-2xl border border-border">
            <div className="bg-primary/10 p-3 rounded-xl text-primary"><MapPin className="h-6 w-6" /></div>
            <div>
              <p className="font-semibold text-foreground">{t('address')}</p>
              <p className="text-muted-foreground">{address}</p>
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
              title={`${config.brandName} Location`}
            ></iframe>
          </div>
        </motion.div>

        {/* قسم الفورم */}
        <motion.form onSubmit={handleSubmit} initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="space-y-4 bg-card p-8 rounded-3xl border border-border shadow-sm">
          {status === 'sent' ? (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-400">
              {t('sent')}
            </div>
          ) : null}
          {status === 'error' ? (
            <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {t('error')}
            </div>
          ) : null}
          <div>
            <label htmlFor="contact-name" className="block text-sm font-medium mb-2 text-foreground">{t('name')}</label>
            <input
              id="contact-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              className="w-full rounded-lg border border-input bg-background px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div>
            <label htmlFor="contact-email" className="block text-sm font-medium mb-2 text-foreground">{t('email')}</label>
            <input
              id="contact-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
              className="w-full rounded-lg border border-input bg-background px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div>
            <label htmlFor="contact-message" className="block text-sm font-medium mb-2 text-foreground">{t('message')}</label>
            <textarea
              id="contact-message"
              rows={4}
              required
              value={form.message}
              onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
              className="w-full rounded-lg border border-input bg-background px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50"
            ></textarea>
          </div>
          <Button type="submit" disabled={sending} className="w-full h-12 rounded-xl">
            {sending ? t('sending') : t('send')}
          </Button>
        </motion.form>
      </div>
    </div>
  );
}
