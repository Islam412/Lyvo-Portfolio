'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ArrowLeft, Lock, LogIn, User } from 'lucide-react';
import { adminBtnPrimary, adminCard, adminInput, adminLabel } from './ui';

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const t = useTranslations('Admin');
  const locale = useLocale();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      if (!res.ok) {
        setError(t('login.invalid'));
        setLoading(false);
        return;
      }
      const safeNext =
        nextPath && nextPath.startsWith('/') && nextPath.includes('/admin') && !nextPath.includes('/admin/login')
          ? nextPath
          : `/${locale}/admin`;
      window.location.href = safeNext;
    } catch {
      setError(t('common.error'));
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <span className="text-3xl font-bold tracking-wide text-primary">{t('brand')}</span>
          <p className="mt-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {t('panel')}
          </p>
        </div>

        <div className={`${adminCard} p-6 sm:p-8`}>
          <h1 className="text-xl font-bold">{t('login.title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('login.subtitle')}</p>

          {error ? (
            <div className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="admin-identifier" className={adminLabel}>
                {t('login.email')}
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="admin-identifier"
                  type="text"
                  required
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className={`${adminInput} ps-9`}
                  placeholder="super / super@gmail.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className={adminLabel}>
                {t('login.password')}
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${adminInput} ps-9`}
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className={`${adminBtnPrimary} w-full`}>
              <LogIn className="h-4 w-4" />
              {loading ? t('login.submitting') : t('login.submit')}
            </button>
          </form>
        </div>

        <div className="mt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            {t('login.backHome')}
          </Link>
        </div>
      </div>
    </div>
  );
}
