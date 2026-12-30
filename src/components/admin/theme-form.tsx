'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { Palette, Save } from 'lucide-react';
import type { ThemeValues } from '@/lib/theme';
import { adminBtnPrimary, adminCard, adminInput, adminLabel } from './ui';

const COLOR_FIELDS: (keyof ThemeValues)[] = [
  'primaryColor',
  'secondaryColor',
  'backgroundColor',
  'surfaceColor',
  'textColor',
  'borderColor',
];

const FONT_PRESETS = [
  'system-ui, -apple-system, sans-serif',
  "'Cairo', sans-serif",
  "'Tajawal', sans-serif",
  "'Amiri', serif",
  "'Inter', sans-serif",
];

const COLOR_PRESETS: Array<{ key: string; primary: string; secondary: string; surface: string; background: string; text: string; border: string }> = [
  { key: 'indigo', primary: '#6366f1', secondary: '#cbd5e1', surface: '#f8fafc', background: '#ffffff', text: '#0f172a', border: '#e2e8f0' },
  { key: 'emerald', primary: '#10b981', secondary: '#cbd5e1', surface: '#f0fdf4', background: '#ffffff', text: '#052e16', border: '#d1fae5' },
  { key: 'rose', primary: '#e11d48', secondary: '#e2e8f0', surface: '#fff1f2', background: '#ffffff', text: '#1f0a0f', border: '#fecdd3' },
  { key: 'amber', primary: '#d97706', secondary: '#e2e8f0', surface: '#fffbeb', background: '#ffffff', text: '#1c1204', border: '#fde68a' },
  { key: 'ocean', primary: '#0284c7', secondary: '#cbd5e1', surface: '#f0f9ff', background: '#ffffff', text: '#082f49', border: '#bae6fd' },
  { key: 'dark', primary: '#818cf8', secondary: '#334155', surface: '#1e293b', background: '#0f172a', text: '#f8fafc', border: '#334155' },
];

function isHexColor(value: string) {
  return /^#[0-9a-fA-F]{6}$/.test(value);
}

export function ThemeForm({
  initial,
  canWrite,
}: {
  initial: ThemeValues;
  canWrite: boolean;
}) {
  const t = useTranslations('Admin');
  const router = useRouter();
  const [theme, setTheme] = useState<ThemeValues>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function update<K extends keyof ThemeValues>(key: K, value: ThemeValues[K]) {
    setTheme((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canWrite) return;
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch('/api/admin/theme', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(theme),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || t('common.error'));
        return;
      }
      setSuccess(t('theme.saved'));
      router.refresh();
    } catch {
      setError(t('common.error'));
    } finally {
      setSaving(false);
    }
  }

  const fontOptions = FONT_PRESETS.includes(theme.fontFamily)
    ? FONT_PRESETS
    : [theme.fontFamily, ...FONT_PRESETS];

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t('theme.title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('theme.subtitle')}</p>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-5 lg:grid-cols-5">
        <div className={`${adminCard} space-y-4 p-5 sm:p-6 lg:col-span-3`}>
          {!canWrite ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-400">
              {t('theme.readOnly')}
            </div>
          ) : null}
          <div>
            <p className={adminLabel}>{t('theme.presets')}</p>
            <div className="flex flex-wrap gap-2">
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.key}
                  type="button"
                  disabled={!canWrite}
                  onClick={() =>
                    setTheme((prev) => ({
                      ...prev,
                      primaryColor: preset.primary,
                      secondaryColor: preset.secondary,
                      surfaceColor: preset.surface,
                      backgroundColor: preset.background,
                      textColor: preset.text,
                      borderColor: preset.border,
                    }))
                  }
                  className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-xs font-medium hover:bg-secondary disabled:opacity-60"
                >
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: preset.primary }} />
                  {t(`theme.preset_${preset.key}`)}
                </button>
              ))}
            </div>
          </div>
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

          <div className="grid gap-4 sm:grid-cols-2">
            {COLOR_FIELDS.map((field) => {
              const value = theme[field];
              const colorValue = isHexColor(value) ? value : '#000000';
              return (
                <div key={field}>
                  <label htmlFor={`theme-${field}`} className={adminLabel}>
                    {t(`theme.${field}`)}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={colorValue}
                      disabled={!canWrite}
                      onChange={(e) => update(field, e.target.value)}
                      className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-input bg-background p-1 disabled:cursor-not-allowed"
                      aria-label={t(`theme.${field}`)}
                    />
                    <input
                      id={`theme-${field}`}
                      value={value}
                      disabled={!canWrite}
                      onChange={(e) => update(field, e.target.value)}
                      className={`${adminInput} font-mono`}
                      dir="ltr"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="theme-fontFamily" className={adminLabel}>
                {t('theme.fontFamily')}
              </label>
              <select
                id="theme-fontFamily"
                value={theme.fontFamily}
                disabled={!canWrite}
                onChange={(e) => update('fontFamily', e.target.value)}
                className={adminInput}
                dir="ltr"
              >
                {fontOptions.map((font) => (
                  <option key={font} value={font}>
                    {font}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="theme-fontSizeBase" className={adminLabel}>
                {t('theme.fontSizeBase')}
              </label>
              <input
                id="theme-fontSizeBase"
                value={theme.fontSizeBase}
                disabled={!canWrite}
                onChange={(e) => update('fontSizeBase', e.target.value)}
                className={adminInput}
                dir="ltr"
              />
            </div>
            <div>
              <label htmlFor="theme-layoutMode" className={adminLabel}>
                {t('theme.layoutMode')}
              </label>
              <select
                id="theme-layoutMode"
                value={theme.layoutMode}
                disabled={!canWrite}
                onChange={(e) => update('layoutMode', e.target.value)}
                className={adminInput}
              >
                <option value="default">{t('theme.layoutDefault')}</option>
                <option value="boxed">{t('theme.layoutBoxed')}</option>
                <option value="compact">{t('theme.layoutCompact')}</option>
              </select>
            </div>
            <div>
              <label htmlFor="theme-containerWidth" className={adminLabel}>
                {t('theme.containerWidth')}
              </label>
              <input
                id="theme-containerWidth"
                value={theme.containerWidth}
                disabled={!canWrite}
                onChange={(e) => update('containerWidth', e.target.value)}
                className={adminInput}
                dir="ltr"
              />
            </div>
            <div>
              <label htmlFor="theme-borderRadius" className={adminLabel}>
                {t('theme.borderRadius')}
              </label>
              <input
                id="theme-borderRadius"
                value={theme.borderRadius}
                disabled={!canWrite}
                onChange={(e) => update('borderRadius', e.target.value)}
                className={adminInput}
                dir="ltr"
                placeholder="1rem"
              />
            </div>
          </div>

          {canWrite ? (
            <div className="pt-2">
              <button type="submit" disabled={saving} className={adminBtnPrimary}>
                <Save className="h-4 w-4" />
                {saving ? t('common.saving') : t('common.save')}
              </button>
            </div>
          ) : null}
        </div>

        {/* Live preview */}
        <div className="lg:col-span-2">
          <div className={`${adminCard} sticky top-20 p-5`}>
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold">
              <Palette className="h-4 w-4 text-primary" />
              {t('theme.preview')}
            </h2>
            <div
              className="rounded-2xl border p-5 transition-all"
              style={{
                backgroundColor: theme.backgroundColor,
                color: theme.textColor,
                borderColor: theme.borderColor,
                fontFamily: theme.fontFamily,
                fontSize: theme.fontSizeBase,
                borderRadius: theme.borderRadius,
              }}
            >
              <p className="text-lg font-bold">{t('theme.previewTitle')}</p>
              <p className="mt-2 text-sm opacity-80">{t('theme.previewText')}</p>
              <div
                className="mt-4 rounded-xl border p-3 text-sm"
                style={{
                  backgroundColor: theme.surfaceColor,
                  borderColor: theme.borderColor,
                  color: theme.textColor,
                }}
              >
                {t('theme.previewButton')}
              </div>
              <button
                type="button"
                className="mt-3 rounded-xl px-4 py-2 text-sm font-medium"
                style={{
                  backgroundColor: theme.primaryColor,
                  color: theme.backgroundColor,
                }}
              >
                {t('theme.previewButton')}
              </button>
              <div
                className="mt-3 h-2 w-1/2 rounded-full"
                style={{ backgroundColor: theme.secondaryColor }}
              />
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
