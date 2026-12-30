'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '@/i18n/navigation';
import { ArrowLeft, Save, Trash2 } from 'lucide-react';
import {
  adminBtnDanger,
  adminBtnPrimary,
  adminBtnSecondary,
  adminCard,
  adminInput,
  adminLabel,
} from './ui';

export type RoleOption = { name: string; description: string | null };

export function UserForm({
  mode,
  roles,
  user,
  canWrite,
  canDelete = false,
  currentUserRole,
}: {
  mode: 'create' | 'edit';
  roles: RoleOption[];
  user?: { id: string; username: string | null; name: string; email: string; role: string; isActive: boolean };
  canWrite: boolean;
  canDelete?: boolean;
  currentUserRole: string;
}) {
  const t = useTranslations('Admin');
  const router = useRouter();
  const [name, setName] = useState(user?.name ?? '');
  const [username, setUsername] = useState(user?.username ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(user?.role ?? roles[0]?.name ?? 'USER');
  const [isActive, setIsActive] = useState(user?.isActive ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const availableRoles = roles.filter(
    (r) => currentUserRole === 'SUPER_ADMIN' || r.name !== 'SUPER_ADMIN' || r.name === user?.role
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canWrite) return;
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const payload: Record<string, unknown> = {
        name,
        username: username.trim() || null,
        email,
        role,
        isActive,
      };
      if (password) payload.password = password;

      const res =
        mode === 'create'
          ? await fetch('/api/admin/users', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            })
          : await fetch(`/api/admin/users/${user!.id}`, {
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
        router.replace('/admin/users');
        router.refresh();
      } else {
        setPassword('');
        setSuccess(t('users.updated'));
        router.refresh();
      }
    } catch {
      setError(t('common.error'));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!user || !canDelete) return;
    if (!window.confirm(t('users.deleteConfirm'))) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || t('common.error'));
        return;
      }
      router.replace('/admin/users');
      router.refresh();
    } catch {
      setError(t('common.error'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/users"
          className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-sm transition hover:bg-secondary"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          {t('common.back')}
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">
          {mode === 'create' ? t('users.createTitle') : t('users.editTitle')}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className={`${adminCard} space-y-4 p-5 sm:p-6`}>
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

        <div>
          <label htmlFor="user-name" className={adminLabel}>
            {t('users.name')}
          </label>
          <input
            id="user-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            minLength={2}
            disabled={!canWrite}
            className={adminInput}
          />
        </div>

        <div>
          <label htmlFor="user-username" className={adminLabel}>
            {t('users.username')}
          </label>
          <input
            id="user-username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={!canWrite}
            className={adminInput}
            dir="ltr"
            autoComplete="off"
            pattern="[A-Za-z0-9_.-]{0,30}"
          />
          <p className="mt-1 text-xs text-muted-foreground">{t('users.usernameHint')}</p>
        </div>

        <div>
          <label htmlFor="user-email" className={adminLabel}>
            {t('users.email')}
          </label>
          <input
            id="user-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={!canWrite}
            className={adminInput}
            dir="ltr"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="user-role" className={adminLabel}>
              {t('users.roleLabel')}
            </label>
            <select
              id="user-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              disabled={!canWrite}
              className={adminInput}
            >
              {availableRoles.map((r) => (
                <option key={r.name} value={r.name}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="user-password" className={adminLabel}>
              {t('users.password')}
            </label>
            <input
              id="user-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={!canWrite}
              required={mode === 'create'}
              minLength={8}
              autoComplete="new-password"
              className={adminInput}
              placeholder={mode === 'edit' ? '••••••••' : ''}
            />
            {mode === 'edit' ? (
              <p className="mt-1 text-xs text-muted-foreground">{t('users.passwordHint')}</p>
            ) : null}
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border px-3 py-2.5 text-sm">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            disabled={!canWrite}
            className="h-4 w-4 accent-[var(--primary)]"
          />
          {t('users.activeLabel')}
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap gap-2">
            {canWrite ? (
              <button type="submit" disabled={saving} className={adminBtnPrimary}>
                <Save className="h-4 w-4" />
                {saving ? t('common.saving') : t('common.save')}
              </button>
            ) : null}
            <Link href="/admin/users" className={adminBtnSecondary}>
              {t('common.cancel')}
            </Link>
          </div>
          {mode === 'edit' && canDelete && user ? (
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
        </div>
      </form>
    </div>
  );
}
