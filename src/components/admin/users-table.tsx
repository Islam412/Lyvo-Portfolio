'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, useRouter } from '@/i18n/navigation';
import { Pencil, Search, Trash2, UserCheck, UserX } from 'lucide-react';
import { adminBadge, adminBtnDanger, adminCard, adminInput } from './ui';

export type AdminUserRow = {
  id: string;
  username: string | null;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
};

export function UsersTable({
  users,
  currentUserId,
  canUpdate,
  canDelete,
}: {
  users: AdminUserRow[];
  currentUserId: string;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const t = useTranslations('Admin');
  const locale = useLocale();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.username || '').toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
    );
  }, [users, query]);

  function formatDate(value: string) {
    try {
      return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
        dateStyle: 'medium',
      }).format(new Date(value));
    } catch {
      return value;
    }
  }

  async function toggleActive(user: AdminUserRow) {
    setBusyId(user.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || t('common.error'));
      } else {
        router.refresh();
      }
    } catch {
      setError(t('common.error'));
    } finally {
      setBusyId(null);
    }
  }

  async function removeUser(user: AdminUserRow) {
    if (!window.confirm(t('users.deleteConfirm'))) return;
    setBusyId(user.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || t('common.error'));
      } else {
        router.refresh();
      }
    } catch {
      setError(t('common.error'));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className={`${adminCard} overflow-hidden`}>
      <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('users.searchPlaceholder')}
            className={`${adminInput} ps-9`}
          />
        </div>
        <span className="text-xs text-muted-foreground">
          {filtered.length} / {users.length}
        </span>
      </div>

      {error ? (
        <div className="border-b border-destructive/30 bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-start text-sm">
          <thead className="bg-secondary/50 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-start font-medium">{t('users.name')}</th>
              <th className="px-4 py-3 text-start font-medium">{t('users.role')}</th>
              <th className="px-4 py-3 text-start font-medium">{t('common.status')}</th>
              <th className="px-4 py-3 text-start font-medium">{t('users.createdAt')}</th>
              <th className="px-4 py-3 text-end font-medium">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                  {t('users.empty')}
                </td>
              </tr>
            ) : (
              filtered.map((user) => {
                const isSelf = user.id === currentUserId;
                const busy = busyId === user.id;
                return (
                  <tr key={user.id} className="hover:bg-secondary/30">
                    <td className="px-4 py-3">
                      <p className="font-medium">
                        {user.name}
                        {isSelf ? (
                          <span className="ms-2 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                            {t('users.you')}
                          </span>
                        ) : null}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {user.username ? (
                          <span className="me-1 font-mono text-primary" dir="ltr">
                            @{user.username}
                          </span>
                        ) : null}
                        {user.email}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`${adminBadge} border-primary/20 bg-primary/10 text-primary`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`${adminBadge} ${
                          user.isActive
                            ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : 'border-destructive/20 bg-destructive/10 text-destructive'
                        }`}
                      >
                        {user.isActive ? t('common.active') : t('common.inactive')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(user.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        {(canUpdate || canDelete) ? (
                          <Link
                            href={`/admin/users/${user.id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium transition hover:bg-secondary"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            {canUpdate ? t('common.edit') : t('common.view')}
                          </Link>
                        ) : null}
                        {canUpdate && !isSelf ? (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => toggleActive(user)}
                            className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium transition hover:bg-secondary disabled:opacity-50"
                          >
                            {user.isActive ? (
                              <>
                                <UserX className="h-3.5 w-3.5" />
                                {t('users.deactivate')}
                              </>
                            ) : (
                              <>
                                <UserCheck className="h-3.5 w-3.5" />
                                {t('users.activate')}
                              </>
                            )}
                          </button>
                        ) : null}
                        {canDelete && !isSelf ? (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => removeUser(user)}
                            className={`${adminBtnDanger} px-2.5 py-1.5 text-xs`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            {t('common.delete')}
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
