'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { RotateCcw, Save, Search, X } from 'lucide-react';
import type { ContentEntry } from '@/lib/content';
import { adminBtnPrimary, adminCard, adminInput } from './ui';

type EditableEntry = ContentEntry & { arValue: string; enValue: string };

const NAMESPACES = ['Home', 'About', 'Services', 'Team', 'Careers', 'Contact', 'Sellers', 'Header', 'Footer'];

export function ContentManager({
  initialEntries,
  canWrite,
}: {
  initialEntries: ContentEntry[];
  canWrite: boolean;
}) {
  const t = useTranslations('Admin');
  const router = useRouter();
  const [entries, setEntries] = useState<EditableEntry[]>(() =>
    initialEntries.map((e) => ({
      ...e,
      arValue: e.overrideAr ?? e.ar,
      enValue: e.overrideEn ?? e.en,
    }))
  );
  const [activeNs, setActiveNs] = useState<string>('Home');
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const namespaces = useMemo(
    () => NAMESPACES.filter((ns) => entries.some((e) => e.namespace === ns)),
    [entries]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((e) => {
      const nsOk = q ? true : e.namespace === activeNs;
      const searchOk =
        !q ||
        e.key.toLowerCase().includes(q) ||
        e.ar.toLowerCase().includes(q) ||
        e.en.toLowerCase().includes(q);
      return nsOk && searchOk;
    });
  }, [entries, activeNs, search]);

  function updateValue(key: string, locale: 'ar' | 'en', value: string) {
    setEntries((prev) =>
      prev.map((entry) =>
        entry.key === key
          ? { ...entry, [locale === 'ar' ? 'arValue' : 'enValue']: value }
          : entry
      )
    );
    setSuccess(null);
  }

  function resetField(entry: EditableEntry, locale: 'ar' | 'en') {
    if (locale === 'ar') updateValue(entry.key, 'ar', entry.ar);
    else updateValue(entry.key, 'en', entry.en);
  }

  async function handleSave() {
    if (!canWrite) return;
    const changes: Array<{ locale: 'ar' | 'en'; key: string; value: string | null }> = [];
    for (const entry of entries) {
      for (const locale of ['ar', 'en'] as const) {
        const value = locale === 'ar' ? entry.arValue : entry.enValue;
        const defaultVal = locale === 'ar' ? entry.ar : entry.en;
        const existingOverride = locale === 'ar' ? entry.overrideAr : entry.overrideEn;
        if (value !== defaultVal) {
          if (value !== (existingOverride ?? defaultVal) || existingOverride === null) {
            changes.push({ locale, key: entry.key, value });
          }
        } else if (existingOverride !== null) {
          changes.push({ locale, key: entry.key, value: null });
        }
      }
    }
    if (changes.length === 0) {
      setSuccess(t('content.noChanges'));
      return;
    }
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ changes }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || t('common.error'));
        return;
      }
      const updated: ContentEntry[] = data.entries ?? [];
      setEntries(
        updated.map((e) => ({
          ...e,
          arValue: e.overrideAr ?? e.ar,
          enValue: e.overrideEn ?? e.en,
        }))
      );
      setSuccess(t('content.saved'));
      router.refresh();
    } catch {
      setError(t('common.error'));
    } finally {
      setSaving(false);
    }
  }

  async function handleResetAll() {
    if (!canWrite) return;
    if (!window.confirm(t('content.resetAllConfirm'))) return;
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch('/api/admin/content', { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || t('common.error'));
        return;
      }
      const updated: ContentEntry[] = data.entries ?? [];
      setEntries(
        updated.map((e) => ({
          ...e,
          arValue: e.overrideAr ?? e.ar,
          enValue: e.overrideEn ?? e.en,
        }))
      );
      setSuccess(t('content.resetAllDone'));
      router.refresh();
    } catch {
      setError(t('common.error'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t('content.title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('content.subtitle')}</p>
        </div>
        {canWrite ? (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleResetAll}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl border border-destructive/30 px-4 py-2 text-sm font-medium text-destructive transition hover:bg-destructive/10 disabled:opacity-60"
            >
              <X className="h-4 w-4" />
              {t('content.resetAll')}
            </button>
            <button type="button" onClick={handleSave} disabled={saving} className={adminBtnPrimary}>
              <Save className="h-4 w-4" />
              {saving ? t('common.saving') : t('content.saveAll')}
            </button>
          </div>
        ) : null}
      </div>

      {!canWrite ? (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-400">
          {t('content.readOnly')}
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

      <div className={`${adminCard} p-4`}>
        <div className="flex flex-wrap items-center gap-2">
          {namespaces.map((ns) => (
            <button
              key={ns}
              type="button"
              onClick={() => {
                setActiveNs(ns);
                setSearch('');
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                !search && activeNs === ns
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              {ns}
            </button>
          ))}
          <div className="relative ms-auto">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('common.search')}
              className={`${adminInput} w-56 ps-9`}
            />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className={`${adminCard} p-6 text-sm text-muted-foreground`}>{t('content.empty')}</div>
        ) : null}
        {filtered.map((entry) => {
          const overriddenAr = entry.arValue !== entry.ar;
          const overriddenEn = entry.enValue !== entry.en;
          return (
            <div key={entry.key} className={`${adminCard} p-4`}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-xs font-semibold text-primary" dir="ltr">
                    {entry.key}
                  </p>
                  <p className="text-[11px] text-muted-foreground">{entry.namespace}</p>
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-xs font-semibold text-muted-foreground">{t('content.arabic')}</label>
                    {overriddenAr && canWrite ? (
                      <button
                        type="button"
                        onClick={() => resetField(entry, 'ar')}
                        className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-primary"
                      >
                        <RotateCcw className="h-3 w-3" />
                        {t('content.reset')}
                      </button>
                    ) : null}
                  </div>
                  <textarea
                    dir="rtl"
                    rows={entry.ar.length > 60 ? 3 : 1}
                    value={entry.arValue}
                    disabled={!canWrite}
                    onChange={(e) => updateValue(entry.key, 'ar', e.target.value)}
                    className={`${adminInput} resize-y ${overriddenAr ? 'border-primary/50' : ''}`}
                  />
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-xs font-semibold text-muted-foreground">{t('content.english')}</label>
                    {overriddenEn && canWrite ? (
                      <button
                        type="button"
                        onClick={() => resetField(entry, 'en')}
                        className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-primary"
                      >
                        <RotateCcw className="h-3 w-3" />
                        {t('content.reset')}
                      </button>
                    ) : null}
                  </div>
                  <textarea
                    dir="ltr"
                    rows={entry.en.length > 60 ? 3 : 1}
                    value={entry.enValue}
                    disabled={!canWrite}
                    onChange={(e) => updateValue(entry.key, 'en', e.target.value)}
                    className={`${adminInput} resize-y ${overriddenEn ? 'border-primary/50' : ''}`}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
