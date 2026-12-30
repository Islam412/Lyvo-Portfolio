'use client';

import { useMemo, useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { Pencil, Plus, X } from 'lucide-react';
import { SECTION_KINDS, type SectionItemDTO, type SectionKind } from '@/lib/sections';
import { SECTION_ICON_NAMES } from '@/lib/icon-map';
import { adminBtnPrimary, adminCard, adminInput, adminLabel } from './ui';

const EMPTY_FORM: Omit<SectionItemDTO, 'id'> = {
  kind: 'services',
  icon: '',
  titleAr: '',
  titleEn: '',
  descAr: '',
  descEn: '',
  prefix: '',
  value: '',
  suffix: '',
  link: '',
  metaAr: '',
  metaEn: '',
  published: true,
  sortOrder: 0,
};

export function SectionsManager({
  initialItems,
  canWrite,
}: {
  initialItems: SectionItemDTO[];
  canWrite: boolean;
}) {
  const t = useTranslations('Admin');
  const locale = useLocale();
  const router = useRouter();
  const [items, setItems] = useState<SectionItemDTO[]>(initialItems);
  const [activeKind, setActiveKind] = useState<SectionKind>('services');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Omit<SectionItemDTO, 'id'>>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of items) map[item.kind] = (map[item.kind] ?? 0) + 1;
    return map;
  }, [items]);

  const visible = useMemo(
    () =>
      items
        .filter((item) => item.kind === activeKind)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [items, activeKind]
  );

  function openCreate() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, kind: activeKind, sortOrder: (counts[activeKind] ?? 0) + 1 });
    setError(null);
    setSuccess(null);
    setShowForm(true);
  }

  function openEdit(item: SectionItemDTO) {
    setEditingId(item.id);
    const { id: _id, ...rest } = item;
    setForm(rest);
    setError(null);
    setSuccess(null);
    setShowForm(true);
  }

  const setField = <K extends keyof Omit<SectionItemDTO, 'id'>>(
    key: K,
    value: Omit<SectionItemDTO, 'id'>[K]
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canWrite) return;
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(editingId ? `/api/admin/sections/${editingId}` : '/api/admin/sections', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || t('common.error'));
        return;
      }
      const item: SectionItemDTO = data.item;
      setItems((prev) => {
        const next = editingId
          ? prev.map((existing) => (existing.id === item.id ? item : existing))
          : [...prev, item];
        return next.sort((a, b) => a.sortOrder - b.sortOrder);
      });
      setActiveKind(item.kind);
      setSuccess(editingId ? t('sections.updated') : t('sections.created'));
      setShowForm(false);
      setEditingId(null);
      router.refresh();
    } catch {
      setError(t('common.error'));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: SectionItemDTO) {
    if (!canWrite) return;
    if (!window.confirm(t('sections.deleteConfirm'))) return;
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`/api/admin/sections/${item.id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || t('common.error'));
        return;
      }
      setItems((prev) => prev.filter((existing) => existing.id !== item.id));
      if (editingId === item.id) {
        setShowForm(false);
        setEditingId(null);
      }
      setSuccess(t('sections.deleted'));
      router.refresh();
    } catch {
      setError(t('common.error'));
    }
  }

  async function togglePublished(item: SectionItemDTO) {
    if (!canWrite) return;
    const res = await fetch(`/api/admin/sections/${item.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ published: !item.published }),
    });
    if (res.ok) {
      const data = await res.json();
      setItems((prev) => prev.map((existing) => (existing.id === item.id ? data.item : existing)));
      router.refresh();
    }
  }

  const kind = form.kind;
  const isStats = kind === 'stats';
  const isJobs = kind === 'jobs';
  const isBenefit = kind === 'seller_benefits';
  const hasDesc = kind === 'services' || kind === 'about' || isJobs;
  const hasIcon = kind === 'services' || kind === 'about';

  const titleOf = (item: SectionItemDTO) => {
    const title = locale === 'ar' ? item.titleAr : item.titleEn || item.titleAr;
    if (title) return title;
    return isStats ? `${item.prefix}${item.value}${item.suffix}` : '—';
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t('sections.title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('sections.subtitle')}</p>
        </div>
        {canWrite ? (
          <button type="button" onClick={openCreate} className={adminBtnPrimary}>
            <Plus className="h-4 w-4" />
            {t('sections.addItem')}
          </button>
        ) : null}
      </div>

      {!canWrite ? (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-400">
          {t('sections.readOnly')}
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

      <div className={`${adminCard} flex flex-wrap gap-2 p-4`}>
        {SECTION_KINDS.map((itemKind) => (
          <button
            key={itemKind}
            type="button"
            onClick={() => setActiveKind(itemKind)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              activeKind === itemKind
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            {t(`sections.kinds.${itemKind}`)}
            <span className="ms-1.5 opacity-70">{counts[itemKind] ?? 0}</span>
          </button>
        ))}
      </div>

      {showForm ? (
        <form onSubmit={handleSubmit} className={`${adminCard} space-y-4 p-5`}>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">
              {editingId ? t('sections.editTitle') : t('sections.createTitle')} ·{' '}
              {t(`sections.kinds.${kind}`)}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary"
              aria-label={t('common.cancel')}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {!editingId ? (
              <div>
                <label className={adminLabel}>{t('sections.kind')}</label>
                <select
                  value={form.kind}
                  onChange={(e) => setField('kind', e.target.value as SectionKind)}
                  className={adminInput}
                >
                  {SECTION_KINDS.map((itemKind) => (
                    <option key={itemKind} value={itemKind}>
                      {t(`sections.kinds.${itemKind}`)}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            {hasIcon ? (
              <div>
                <label className={adminLabel}>{t('sections.icon')}</label>
                <select
                  value={form.icon}
                  onChange={(e) => setField('icon', e.target.value)}
                  className={adminInput}
                  dir="ltr"
                >
                  <option value="">— {t('sections.noIcon')} —</option>
                  {SECTION_ICON_NAMES.map((icon) => (
                    <option key={icon} value={icon}>
                      {icon}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            {isStats ? (
              <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                <div>
                  <label className={adminLabel}>{t('sections.prefix')}</label>
                  <input
                    value={form.prefix}
                    onChange={(e) => setField('prefix', e.target.value)}
                    className={adminInput}
                    dir="ltr"
                    placeholder="+"
                  />
                </div>
                <div>
                  <label className={adminLabel}>{t('sections.value')}</label>
                  <input
                    value={form.value}
                    onChange={(e) => setField('value', e.target.value)}
                    className={adminInput}
                    dir="ltr"
                    placeholder="22000"
                    required
                  />
                </div>
                <div>
                  <label className={adminLabel}>{t('sections.suffix')}</label>
                  <input
                    value={form.suffix}
                    onChange={(e) => setField('suffix', e.target.value)}
                    className={adminInput}
                    dir="ltr"
                    placeholder="%"
                  />
                </div>
              </div>
            ) : null}

            <div>
              <label className={adminLabel}>
                {isBenefit ? t('sections.benefitAr') : t('sections.titleAr')}
              </label>
              <input
                value={form.titleAr}
                onChange={(e) => setField('titleAr', e.target.value)}
                dir="rtl"
                className={adminInput}
                required={!isStats}
              />
            </div>
            <div>
              <label className={adminLabel}>
                {isBenefit ? t('sections.benefitEn') : t('sections.titleEn')}
              </label>
              <input
                value={form.titleEn}
                onChange={(e) => setField('titleEn', e.target.value)}
                dir="ltr"
                className={adminInput}
              />
            </div>

            {hasDesc ? (
              <>
                <div className={isJobs ? 'sm:col-span-2' : ''}>
                  <label className={adminLabel}>{t('sections.descAr')}</label>
                  <textarea
                    rows={isJobs ? 2 : 3}
                    value={form.descAr}
                    onChange={(e) => setField('descAr', e.target.value)}
                    dir="rtl"
                    className={`${adminInput} resize-y`}
                  />
                </div>
                <div className={isJobs ? 'sm:col-span-2' : ''}>
                  <label className={adminLabel}>{t('sections.descEn')}</label>
                  <textarea
                    rows={isJobs ? 2 : 3}
                    value={form.descEn}
                    onChange={(e) => setField('descEn', e.target.value)}
                    dir="ltr"
                    className={`${adminInput} resize-y`}
                  />
                </div>
              </>
            ) : null}

            {isJobs ? (
              <>
                <div>
                  <label className={adminLabel}>{t('sections.metaAr')}</label>
                  <input
                    value={form.metaAr}
                    onChange={(e) => setField('metaAr', e.target.value)}
                    dir="rtl"
                    className={adminInput}
                    placeholder="القاهرة · دوام كامل"
                  />
                </div>
                <div>
                  <label className={adminLabel}>{t('sections.metaEn')}</label>
                  <input
                    value={form.metaEn}
                    onChange={(e) => setField('metaEn', e.target.value)}
                    dir="ltr"
                    className={adminInput}
                    placeholder="Cairo · Full-time"
                  />
                </div>
              </>
            ) : null}

            {isJobs || kind === 'services' || kind === 'about' ? (
              <div className="sm:col-span-2">
                <label className={adminLabel}>{t('sections.link')}</label>
                <input
                  value={form.link}
                  onChange={(e) => setField('link', e.target.value)}
                  dir="ltr"
                  className={adminInput}
                  placeholder="https://..."
                />
              </div>
            ) : null}

            <div>
              <label className={adminLabel}>{t('sections.sortOrder')}</label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setField('sortOrder', Number(e.target.value))}
                dir="ltr"
                className={adminInput}
              />
            </div>
            <label className="flex items-center gap-2 self-end pb-2 text-sm">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setField('published', e.target.checked)}
              />
              {t('sections.published')}
            </label>
          </div>

          <div className="flex gap-2">
            <button type="submit" disabled={saving} className={adminBtnPrimary}>
              {saving ? t('common.saving') : t('common.save')}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-border px-4 py-2 text-sm"
            >
              {t('common.cancel')}
            </button>
          </div>
        </form>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        {visible.length === 0 ? (
          <div className={`${adminCard} p-6 text-sm text-muted-foreground md:col-span-2`}>
            {t('sections.empty')}
          </div>
        ) : null}
        {visible.map((item) => (
          <div key={item.id} className={`${adminCard} relative p-4`}>
            {canWrite ? (
              <button
                type="button"
                onClick={() => handleDelete(item)}
                className="absolute end-3 top-3 inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                title={t('common.delete')}
                aria-label={t('common.delete')}
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
            <div className="pe-8">
              <div className="flex items-center gap-2">
                <p className="font-semibold">{titleOf(item)}</p>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    item.published
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : 'bg-secondary text-muted-foreground'
                  }`}
                >
                  {item.published ? t('common.active') : t('common.inactive')}
                </span>
              </div>
              {isStats || isJobs ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  {isStats
                    ? `${item.prefix}${item.value}${item.suffix}`
                    : item.metaEn || item.metaAr || ''}
                </p>
              ) : null}
              {item.descAr || item.descEn ? (
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground" dir="auto">
                  {locale === 'ar' ? item.descAr : item.descEn || item.descAr}
                </p>
              ) : null}
              {canWrite ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs hover:bg-secondary"
                  >
                    <Pencil className="h-3 w-3" /> {t('common.edit')}
                  </button>
                  <button
                    type="button"
                    onClick={() => togglePublished(item)}
                    className="rounded-lg border border-border px-2.5 py-1 text-xs hover:bg-secondary"
                  >
                    {item.published ? t('users.deactivate') : t('users.activate')}
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
