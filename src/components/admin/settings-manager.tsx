'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { Plus, Save, Trash2 } from 'lucide-react';
import {
  adminBtnDanger,
  adminBtnPrimary,
  adminBtnSecondary,
  adminCard,
  adminInput,
  adminLabel,
} from './ui';

export type SettingRow = {
  id: string;
  key: string;
  value: string;
  description: string | null;
};

function SettingEditRow({
  setting,
  canWrite,
  onDeleted,
}: {
  setting: SettingRow;
  canWrite: boolean;
  onDeleted: () => void;
}) {
  const t = useTranslations('Admin');
  const router = useRouter();
  const [value, setValue] = useState(setting.value);
  const [description, setDescription] = useState(setting.description ?? '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setValue(setting.value);
    setDescription(setting.description ?? '');
  }, [setting.value, setting.description]);

  async function save() {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/settings/${setting.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value, description }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || t('common.error'));
        return;
      }
      setMessage(t('settings.saved'));
      router.refresh();
    } catch {
      setError(t('common.error'));
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!window.confirm(t('settings.deleteConfirm'))) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/settings/${setting.id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || t('common.error'));
        return;
      }
      onDeleted();
      router.refresh();
    } catch {
      setError(t('common.error'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-3 border-b border-border p-4 last:border-b-0 sm:grid-cols-12 sm:items-start">
      <div className="sm:col-span-3">
        <p className="font-mono text-sm font-semibold" dir="ltr">
          {setting.key}
        </p>
        {message ? <p className="mt-1 text-xs text-emerald-600">{message}</p> : null}
        {error ? <p className="mt-1 text-xs text-destructive">{error}</p> : null}
      </div>
      <div className="sm:col-span-4">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={!canWrite || saving}
          className={adminInput}
          dir="auto"
          aria-label={t('settings.value')}
        />
      </div>
      <div className="sm:col-span-3">
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={!canWrite || saving}
          placeholder={t('settings.descriptionPlaceholder')}
          className={adminInput}
          dir="auto"
          aria-label={t('settings.description')}
        />
      </div>
      <div className="flex gap-2 sm:col-span-2 sm:justify-end">
        {canWrite ? (
          <>
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className={`${adminBtnSecondary} px-2.5 py-1.5 text-xs`}
            >
              <Save className="h-3.5 w-3.5" />
              {t('common.save')}
            </button>
            <button
              type="button"
              onClick={remove}
              disabled={saving}
              className={`${adminBtnDanger} px-2.5 py-1.5 text-xs`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        )}
      </div>
    </div>
  );
}

export function SettingsManager({
  settings,
  canWrite,
}: {
  settings: SettingRow[];
  canWrite: boolean;
}) {
  const t = useTranslations('Admin');
  const router = useRouter();
  const [key, setKey] = useState('');
  const [value, setValue] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!canWrite) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value, description }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || t('common.error'));
        return;
      }
      setKey('');
      setValue('');
      setDescription('');
      setMessage(t('settings.saved'));
      router.refresh();
    } catch {
      setError(t('common.error'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      {!canWrite ? (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-400">
          {t('settings.readOnly')}
        </div>
      ) : null}

      {canWrite ? (
        <form onSubmit={handleAdd} className={`${adminCard} space-y-4 p-5`}>
          <h2 className="font-semibold">{t('settings.addTitle')}</h2>
          {error ? (
            <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </div>
          ) : null}
          {message ? (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-400">
              {message}
            </div>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="setting-key" className={adminLabel}>
                {t('settings.key')}
              </label>
              <input
                id="setting-key"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                required
                placeholder={t('settings.keyPlaceholder')}
                className={`${adminInput} font-mono`}
                dir="ltr"
              />
            </div>
            <div>
              <label htmlFor="setting-value" className={adminLabel}>
                {t('settings.value')}
              </label>
              <input
                id="setting-value"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                required
                placeholder={t('settings.valuePlaceholder')}
                className={adminInput}
              />
            </div>
            <div>
              <label htmlFor="setting-description" className={adminLabel}>
                {t('settings.description')}
              </label>
              <input
                id="setting-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t('settings.descriptionPlaceholder')}
                className={adminInput}
              />
            </div>
          </div>
          <button type="submit" disabled={saving} className={adminBtnPrimary}>
            <Plus className="h-4 w-4" />
            {saving ? t('common.saving') : t('settings.add')}
          </button>
        </form>
      ) : null}

      <div className={`${adminCard} overflow-hidden`}>
        {settings.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">{t('settings.empty')}</p>
        ) : (
          <>
            <div className="hidden border-b border-border bg-secondary/50 px-4 py-2.5 text-xs font-medium uppercase tracking-wide text-muted-foreground sm:grid sm:grid-cols-12 sm:gap-3">
              <span className="sm:col-span-3">{t('settings.key')}</span>
              <span className="sm:col-span-4">{t('settings.value')}</span>
              <span className="sm:col-span-3">{t('settings.description')}</span>
              <span className="text-end sm:col-span-2">{t('common.actions')}</span>
            </div>
            {settings.map((setting) => (
              <SettingEditRow
                key={setting.id}
                setting={setting}
                canWrite={canWrite}
                onDeleted={() => router.refresh()}
              />
            ))}
          </>
        )}
      </div>
    </div>
  );
}
