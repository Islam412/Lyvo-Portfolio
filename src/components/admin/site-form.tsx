'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { RotateCcw, Save } from 'lucide-react';
import type { SiteConfig } from '@/lib/site-config-shared';
import { adminBtnPrimary, adminCard, adminInput, adminLabel } from './ui';
import { ImageInput } from './image-input';

const GROUPS: Array<{ titleKey: string; fields: Array<{ key: keyof SiteConfig; labelKey: string; type?: 'text' | 'textarea' | 'checkbox' }> }> = [
  {
    titleKey: 'brand',
    fields: [
      { key: 'brandName', labelKey: 'brandName' },
      { key: 'logoUrl', labelKey: 'logoUrl' },
      { key: 'websiteUrl', labelKey: 'websiteUrl' },
      { key: 'heroPrimaryCtaUrl', labelKey: 'heroPrimaryCtaUrl' },
    ],
  },
  {
    titleKey: 'contact',
    fields: [
      { key: 'contactEmail', labelKey: 'contactEmail' },
      { key: 'contactPhone', labelKey: 'contactPhone' },
      { key: 'whatsappNumber', labelKey: 'whatsappNumber' },
      { key: 'addressAr', labelKey: 'addressAr' },
      { key: 'addressEn', labelKey: 'addressEn' },
      { key: 'mapEmbedUrl', labelKey: 'mapEmbedUrl', type: 'textarea' },
    ],
  },
  {
    titleKey: 'apps',
    fields: [
      { key: 'appGooglePlayUrl', labelKey: 'appGooglePlayUrl' },
      { key: 'appStoreUrl', labelKey: 'appStoreUrl' },
      { key: 'linkedinCareersUrl', labelKey: 'linkedinCareersUrl' },
      { key: 'sellerRegisterUrl', labelKey: 'sellerRegisterUrl' },
    ],
  },
  {
    titleKey: 'social',
    fields: [
      { key: 'socialLinkedin', labelKey: 'socialLinkedin' },
      { key: 'socialInstagram', labelKey: 'socialInstagram' },
      { key: 'socialFacebook', labelKey: 'socialFacebook' },
      { key: 'socialTiktok', labelKey: 'socialTiktok' },
    ],
  },
  {
    titleKey: 'announcement',
    fields: [
      { key: 'announcementEnabled', labelKey: 'announcementEnabled', type: 'checkbox' },
      { key: 'announcementTextAr', labelKey: 'announcementTextAr', type: 'textarea' },
      { key: 'announcementTextEn', labelKey: 'announcementTextEn', type: 'textarea' },
    ],
  },
  {
    titleKey: 'credits',
    fields: [
      { key: 'copyrightTextAr', labelKey: 'copyrightTextAr' },
      { key: 'copyrightTextEn', labelKey: 'copyrightTextEn' },
      { key: 'developersTitleAr', labelKey: 'developersTitleAr' },
      { key: 'developersTitleEn', labelKey: 'developersTitleEn' },
      { key: 'developer1NameAr', labelKey: 'developer1NameAr' },
      { key: 'developer1NameEn', labelKey: 'developer1NameEn' },
      { key: 'developer1Url', labelKey: 'developer1Url' },
      { key: 'developer2NameAr', labelKey: 'developer2NameAr' },
      { key: 'developer2NameEn', labelKey: 'developer2NameEn' },
      { key: 'developer2Url', labelKey: 'developer2Url' },
    ],
  },
];

export function SiteForm({ initial, canWrite }: { initial: SiteConfig; canWrite: boolean }) {
  const t = useTranslations('Admin');
  const router = useRouter();
  const [config, setConfig] = useState<SiteConfig>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function update(key: keyof SiteConfig, value: string | boolean) {
    setConfig((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canWrite) return;
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch('/api/admin/site-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || t('common.error'));
        return;
      }
      setConfig(data.config ?? config);
      setSuccess(t('site.saved'));
      router.refresh();
    } catch {
      setError(t('common.error'));
    } finally {
      setSaving(false);
    }
  }

  async function handleReset() {
    if (!canWrite) return;
    if (!window.confirm(t('site.resetConfirm'))) return;
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch('/api/admin/site-config', { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || t('common.error'));
        return;
      }
      setConfig(data.config ?? config);
      setSuccess(t('site.resetDone'));
      router.refresh();
    } catch {
      setError(t('common.error'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t('site.title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('site.subtitle')}</p>
        </div>
        {canWrite ? (
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl border border-destructive/30 px-4 py-2 text-sm font-medium text-destructive transition hover:bg-destructive/10 disabled:opacity-60"
          >
            <RotateCcw className="h-4 w-4" />
            {t('site.resetAll')}
          </button>
        ) : null}
      </div>

      {!canWrite ? (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-400">
          {t('site.readOnly')}
        </div>
      ) : null}
      {error ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      ) : null}
      {success ? (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-400">
          {success}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-5">
        {GROUPS.map((group) => (
          <div key={group.titleKey} className={`${adminCard} space-y-4 p-5`}>
            <h2 className="font-semibold">{t(`site.groups.${group.titleKey}`)}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {group.fields.map((field) => {
                const value = config[field.key];
                if (field.type === 'checkbox') {
                  return (
                    <label key={field.key} className="flex items-center gap-2 text-sm sm:col-span-2">
                      <input
                        type="checkbox"
                        checked={Boolean(value)}
                        disabled={!canWrite}
                        onChange={(e) => update(field.key, e.target.checked)}
                      />
                      {t(`site.fields.${field.labelKey}`)}
                    </label>
                  );
                }
                if (field.key === 'logoUrl') {
                  return (
                    <div key={field.key} className="sm:col-span-2">
                      <label htmlFor={`site-${field.key}`} className={adminLabel}>
                        {t(`site.fields.${field.labelKey}`)}
                      </label>
                      <ImageInput
                        id={`site-${field.key}`}
                        value={String(value ?? '')}
                        onChange={(v) => update(field.key, v)}
                        disabled={!canWrite}
                        folder="site"
                      />
                    </div>
                  );
                }
                return (
                  <div key={field.key} className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
                    <label htmlFor={`site-${field.key}`} className={adminLabel}>
                      {t(`site.fields.${field.labelKey}`)}
                    </label>
                    {field.type === 'textarea' ? (
                      <textarea
                        id={`site-${field.key}`}
                        rows={2}
                        dir="auto"
                        value={String(value)}
                        disabled={!canWrite}
                        onChange={(e) => update(field.key, e.target.value)}
                        className={`${adminInput} resize-y`}
                      />
                    ) : (
                      <input
                        id={`site-${field.key}`}
                        dir="ltr"
                        value={String(value)}
                        disabled={!canWrite}
                        onChange={(e) => update(field.key, e.target.value)}
                        className={adminInput}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {canWrite ? (
          <div className="flex justify-end">
            <button type="submit" disabled={saving} className={adminBtnPrimary}>
              <Save className="h-4 w-4" />
              {saving ? t('common.saving') : t('common.save')}
            </button>
          </div>
        ) : null}
      </form>
    </div>
  );
}
