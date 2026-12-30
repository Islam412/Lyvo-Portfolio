'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { adminBtnPrimary, adminCard, adminInput, adminLabel } from './ui';
import { ImageInput } from './image-input';

export type TeamRow = {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  roleAr: string;
  roleEn: string;
  bioAr: string;
  bioEn: string;
  image: string;
  linkedin: string;
  published: boolean;
  sortOrder: number;
};

const EMPTY_FORM = {
  slug: '',
  nameAr: '',
  nameEn: '',
  roleAr: '',
  roleEn: '',
  bioAr: '',
  bioEn: '',
  image: '',
  linkedin: '',
  published: true,
  sortOrder: 0,
};

export function TeamManager({
  initialMembers,
  canWrite,
}: {
  initialMembers: TeamRow[];
  canWrite: boolean;
}) {
  const t = useTranslations('Admin');
  const router = useRouter();
  const [members, setMembers] = useState<TeamRow[]>(initialMembers);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setShowForm(true);
  }

  function openEdit(member: TeamRow) {
    setEditingId(member.id);
    setForm({
      slug: member.slug,
      nameAr: member.nameAr,
      nameEn: member.nameEn,
      roleAr: member.roleAr,
      roleEn: member.roleEn,
      bioAr: member.bioAr,
      bioEn: member.bioEn,
      image: member.image,
      linkedin: member.linkedin,
      published: member.published,
      sortOrder: member.sortOrder,
    });
    setError(null);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canWrite) return;
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(editingId ? `/api/admin/team/${editingId}` : '/api/admin/team', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || t('common.error'));
        return;
      }
      const member: TeamRow = data.member;
      setMembers((prev) => {
        const next = editingId
          ? prev.map((m) => (m.id === member.id ? member : m))
          : [...prev, member];
        return next.sort((a, b) => a.sortOrder - b.sortOrder);
      });
      setSuccess(editingId ? t('team.updated') : t('team.created'));
      setShowForm(false);
      setEditingId(null);
      router.refresh();
    } catch {
      setError(t('common.error'));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!canWrite) return;
    if (!window.confirm(t('team.deleteConfirm'))) return;
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`/api/admin/team/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || t('common.error'));
        return;
      }
      setMembers((prev) => prev.filter((m) => m.id !== id));
      setSuccess(t('team.deleted'));
      router.refresh();
    } catch {
      setError(t('common.error'));
    }
  }

  async function togglePublished(member: TeamRow) {
    if (!canWrite) return;
    const res = await fetch(`/api/admin/team/${member.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ published: !member.published }),
    });
    if (res.ok) {
      const data = await res.json();
      setMembers((prev) => prev.map((m) => (m.id === member.id ? data.member : m)));
      router.refresh();
    }
  }

  const setField = (key: keyof typeof EMPTY_FORM, value: string | boolean | number) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t('team.title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('team.subtitle')}</p>
        </div>
        {canWrite ? (
          <button type="button" onClick={openCreate} className={adminBtnPrimary}>
            <Plus className="h-4 w-4" />
            {t('team.addMember')}
          </button>
        ) : null}
      </div>

      {!canWrite ? (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-400">
          {t('team.readOnly')}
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

      {showForm ? (
        <form onSubmit={handleSubmit} className={`${adminCard} space-y-4 p-5`}>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">{editingId ? t('team.editTitle') : t('team.createTitle')}</h2>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={adminLabel}>{t('team.slug')}</label>
              <input value={form.slug} onChange={(e) => setField('slug', e.target.value)} required dir="ltr" className={adminInput} placeholder="muhand-essam" />
            </div>
            <div>
              <label className={adminLabel}>{t('team.sortOrder')}</label>
              <input type="number" value={form.sortOrder} onChange={(e) => setField('sortOrder', Number(e.target.value))} dir="ltr" className={adminInput} />
            </div>
            <div>
              <label className={adminLabel}>{t('team.nameAr')}</label>
              <input value={form.nameAr} onChange={(e) => setField('nameAr', e.target.value)} required dir="rtl" className={adminInput} />
            </div>
            <div>
              <label className={adminLabel}>{t('team.nameEn')}</label>
              <input value={form.nameEn} onChange={(e) => setField('nameEn', e.target.value)} required dir="ltr" className={adminInput} />
            </div>
            <div>
              <label className={adminLabel}>{t('team.roleAr')}</label>
              <input value={form.roleAr} onChange={(e) => setField('roleAr', e.target.value)} required dir="rtl" className={adminInput} />
            </div>
            <div>
              <label className={adminLabel}>{t('team.roleEn')}</label>
              <input value={form.roleEn} onChange={(e) => setField('roleEn', e.target.value)} required dir="ltr" className={adminInput} />
            </div>
            <div className="sm:col-span-2">
              <label className={adminLabel}>{t('team.bioAr')}</label>
              <textarea rows={3} value={form.bioAr} onChange={(e) => setField('bioAr', e.target.value)} dir="rtl" className={`${adminInput} resize-y`} />
            </div>
            <div className="sm:col-span-2">
              <label className={adminLabel}>{t('team.bioEn')}</label>
              <textarea rows={3} value={form.bioEn} onChange={(e) => setField('bioEn', e.target.value)} dir="ltr" className={`${adminInput} resize-y`} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="team-image" className={adminLabel}>{t('team.image')}</label>
              <ImageInput
                id="team-image"
                value={form.image}
                onChange={(value) => setField('image', value)}
                disabled={!canWrite}
                folder="team"
              />
            </div>
            <div className="sm:col-span-2">
              <label className={adminLabel}>{t('team.linkedin')}</label>
              <input value={form.linkedin} onChange={(e) => setField('linkedin', e.target.value)} dir="ltr" className={adminInput} placeholder="https://linkedin.com/in/..." />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.published} onChange={(e) => setField('published', e.target.checked)} />
            {t('team.published')}
          </label>
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className={adminBtnPrimary}>
              {saving ? t('common.saving') : t('common.save')}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-xl border border-border px-4 py-2 text-sm">
              {t('common.cancel')}
            </button>
          </div>
        </form>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        {members.length === 0 ? (
          <div className={`${adminCard} p-6 text-sm text-muted-foreground md:col-span-2`}>{t('team.empty')}</div>
        ) : null}
        {members.map((member) => (
          <div key={member.id} className={`${adminCard} flex gap-4 p-4`}>
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-secondary">
              {member.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={member.image} alt={member.nameEn} className="h-full w-full object-cover" />
              ) : null}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{member.nameAr} · {member.nameEn}</p>
                  <p className="truncate text-xs text-muted-foreground">{member.roleAr} · {member.roleEn}</p>
                  <p className="mt-1 font-mono text-[11px] text-primary" dir="ltr">/{member.slug}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    member.published
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : 'bg-secondary text-muted-foreground'
                  }`}
                >
                  {member.published ? t('common.active') : t('common.inactive')}
                </span>
              </div>
              {canWrite ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" onClick={() => openEdit(member)} className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs hover:bg-secondary">
                    <Pencil className="h-3 w-3" /> {t('common.edit')}
                  </button>
                  <button type="button" onClick={() => togglePublished(member)} className="rounded-lg border border-border px-2.5 py-1 text-xs hover:bg-secondary">
                    {member.published ? t('users.deactivate') : t('users.activate')}
                  </button>
                  <button type="button" onClick={() => handleDelete(member.id)} className="inline-flex items-center gap-1 rounded-lg border border-destructive/30 px-2.5 py-1 text-xs text-destructive hover:bg-destructive/10">
                    <Trash2 className="h-3 w-3" /> {t('common.delete')}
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
