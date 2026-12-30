'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '@/i18n/navigation';
import { ArrowLeft, Save, Trash2 } from 'lucide-react';
import {
  adminBadge,
  adminBtnDanger,
  adminBtnPrimary,
  adminBtnSecondary,
  adminCard,
  adminInput,
  adminLabel,
} from './ui';

export type PermissionRecord = {
  id: string;
  name: string;
  label: string;
  module: string;
  action: string;
  description: string | null;
};

export type RoleDetail = {
  id: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  permissions: string[];
};

export function RoleForm({
  mode,
  role,
  permissions,
  canWrite,
}: {
  mode: 'create' | 'edit';
  role?: RoleDetail;
  permissions: PermissionRecord[];
  canWrite: boolean;
}) {
  const t = useTranslations('Admin');
  const router = useRouter();
  const locked = role?.name === 'SUPER_ADMIN';

  const [name, setName] = useState(role?.name ?? '');
  const [description, setDescription] = useState(role?.description ?? '');
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(locked ? permissions.map((p) => p.name) : role?.permissions ?? [])
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const grouped = useMemo(() => {
    const map = new Map<string, PermissionRecord[]>();
    for (const permission of permissions) {
      const list = map.get(permission.module) ?? [];
      list.push(permission);
      map.set(permission.module, list);
    }
    return Array.from(map.entries());
  }, [permissions]);

  function toggle(name: string) {
    if (!canWrite || locked) return;
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canWrite) return;
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const payload: Record<string, unknown> = { description };
      if (mode === 'create') {
        payload.name = name;
        payload.permissions = Array.from(selected);
      } else if (!locked) {
        payload.permissions = Array.from(selected);
      }

      const res =
        mode === 'create'
          ? await fetch('/api/admin/roles', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            })
          : await fetch(`/api/admin/roles/${role!.id}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || t('common.error'));
        return;
      }

      if (mode === 'create') {
        router.replace('/admin/roles');
        router.refresh();
      } else {
        setSuccess(t('roles.saved'));
        router.refresh();
      }
    } catch {
      setError(t('common.error'));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!role || !canWrite || role.isSystem) return;
    if (!window.confirm(t('roles.deleteConfirm'))) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/roles/${role.id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || t('common.error'));
        return;
      }
      router.replace('/admin/roles');
      router.refresh();
    } catch {
      setError(t('common.error'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/admin/roles"
          className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-sm transition hover:bg-secondary"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          {t('common.back')}
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">
          {mode === 'create' ? t('roles.createTitle') : t('roles.editTitle')}
        </h1>
        {role ? (
          <span
            className={`${adminBadge} ${
              role.isSystem
                ? 'border-border bg-secondary text-muted-foreground'
                : 'border-primary/20 bg-primary/10 text-primary'
            }`}
          >
            {role.isSystem ? t('roles.system') : t('roles.custom')}
          </span>
        ) : null}
      </div>

      <form onSubmit={handleSubmit} className={`${adminCard} space-y-5 p-5 sm:p-6`}>
        {!canWrite ? (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-400">
            {t('common.noPermission')}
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

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="role-name" className={adminLabel}>
              {t('roles.name')}
            </label>
            <input
              id="role-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={!canWrite || mode === 'edit'}
              pattern="[A-Za-z][A-Za-z0-9_\- ]*"
              className={`${adminInput} uppercase`}
              dir="ltr"
            />
            {mode === 'create' ? (
              <p className="mt-1 text-xs text-muted-foreground">{t('roles.nameHint')}</p>
            ) : null}
          </div>
          <div>
            <label htmlFor="role-description" className={adminLabel}>
              {t('roles.description')}
            </label>
            <input
              id="role-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={!canWrite}
              className={adminInput}
            />
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold">{t('roles.permissions')}</h2>
            <span className="text-xs text-muted-foreground">
              {t('roles.permissionCount', { count: selected.size })}
            </span>
          </div>
          {locked ? (
            <p className="mb-3 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-primary">
              {t('roles.lockedPermissions')}
            </p>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            {grouped.map(([module, perms]) => (
              <div key={module} className="rounded-xl border border-border p-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {t(`permissions.${module}`)}
                </p>
                <div className="space-y-2">
                  {perms.map((permission) => {
                    const checked = selected.has(permission.name);
                    return (
                      <label
                        key={permission.id}
                        className="flex cursor-pointer items-start gap-2.5 rounded-lg px-1.5 py-1 text-sm transition hover:bg-secondary/60"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={!canWrite || locked}
                          onChange={() => toggle(permission.name)}
                          className="mt-0.5 h-4 w-4 accent-[var(--primary)]"
                        />
                        <span className="min-w-0">
                          <span className="block font-medium">{permission.label}</span>
                          <span className="block font-mono text-[11px] text-muted-foreground" dir="ltr">
                            {permission.name}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap gap-2">
            {canWrite ? (
              <button type="submit" disabled={saving} className={adminBtnPrimary}>
                <Save className="h-4 w-4" />
                {saving ? t('common.saving') : t('common.save')}
              </button>
            ) : null}
            <Link href="/admin/roles" className={adminBtnSecondary}>
              {t('common.cancel')}
            </Link>
          </div>
          {mode === 'edit' && canWrite && role && !role.isSystem ? (
            <button
              type="button"
              onClick={handleDelete}
              disabled={saving}
              className={adminBtnDanger}
            >
              <Trash2 className="h-4 w-4" />
              {t('common.delete')}
            </button>
          ) : null}
          {mode === 'edit' && role?.isSystem ? (
            <span className="text-xs text-muted-foreground">{t('roles.systemLocked')}</span>
          ) : null}
        </div>
      </form>
    </div>
  );
}
