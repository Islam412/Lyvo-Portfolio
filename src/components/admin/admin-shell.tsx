'use client';

import { useState } from 'react';
import { Link, usePathname } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import {
  LayoutDashboard,
  Users,
  Shield,
  Palette,
  Settings,
  ScrollText,
  LogOut,
  Menu,
  X,
  ExternalLink,
  FileText,
  UsersRound,
  Globe,
  LayoutGrid,
  Inbox,
} from 'lucide-react';
import { cn } from 'cn';
import { ThemeToggle } from '@/components/theme-toggle';
import { LanguageSwitcher } from '@/components/language-switcher';
import type { PermissionKey } from '@/lib/auth';

type NavItem = {
  href: string;
  key: string;
  icon: React.ComponentType<{ className?: string }>;
  permission: PermissionKey | null;
};

const NAV_ITEMS: NavItem[] = [
  { href: '/admin', key: 'dashboard', icon: LayoutDashboard, permission: null },
  { href: '/admin/sections', key: 'sections', icon: LayoutGrid, permission: 'content:read' },
  { href: '/admin/content', key: 'content', icon: FileText, permission: 'content:read' },
  { href: '/admin/team', key: 'team', icon: UsersRound, permission: 'team:read' },
  { href: '/admin/messages', key: 'messages', icon: Inbox, permission: 'content:read' },
  { href: '/admin/theme', key: 'theme', icon: Palette, permission: 'theme:read' },
  { href: '/admin/site', key: 'site', icon: Globe, permission: 'settings:read' },
  { href: '/admin/users', key: 'users', icon: Users, permission: 'users:read' },
  { href: '/admin/roles', key: 'roles', icon: Shield, permission: 'roles:read' },
  { href: '/admin/settings', key: 'settings', icon: Settings, permission: 'settings:read' },
  { href: '/admin/activity-logs', key: 'activityLogs', icon: ScrollText, permission: 'activity-logs:read' },
];

export function AdminShell({
  user,
  permissions,
  children,
}: {
  user: { id: string; name: string; email: string; role: string };
  permissions: string[];
  children: React.ReactNode;
}) {
  const t = useTranslations('Admin');
  const pathname = usePathname() || '/admin';
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const visibleItems = NAV_ITEMS.filter(
    (item) => item.permission === null || permissions.includes(item.permission)
  );

  const isActive = (href: string) =>
    href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      window.location.href = '/admin/login';
    }
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Mobile overlay */}
      {sidebarOpen ? (
        <button
          type="button"
          aria-label={t('common.cancel')}
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
        />
      ) : null}

      {/* Sidebar */}
      <aside
        data-open={sidebarOpen ? 'true' : 'false'}
        className={cn(
          'admin-sidebar fixed inset-y-0 start-0 z-50 flex w-64 flex-col border-e border-border bg-card transition-transform duration-200 lg:static'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <Link href="/admin" className="flex flex-col leading-tight" onClick={() => setSidebarOpen(false)}>
            <span className="text-lg font-bold tracking-wide text-primary">{t('brand')}</span>
            <span className="text-xs text-muted-foreground">{t('panel')}</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary lg:hidden"
            aria-label={t('common.cancel')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{t(`nav.${item.key}`)}</span>
              </Link>
            );
          })}

          <a
            href="/ar"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <ExternalLink className="h-4 w-4 shrink-0" />
            <span>{t('nav.viewSite')}</span>
          </a>
        </nav>

        <div className="border-t border-border p-3">
          <div className="rounded-xl bg-secondary/60 px-3 py-2.5">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            <span className="mt-1.5 inline-flex rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
              {user.role}
            </span>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-muted-foreground hover:bg-secondary lg:hidden"
              aria-label={t('panel')}
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden flex-col leading-tight sm:flex">
              <span className="text-sm font-semibold">{t('panel')}</span>
              <span className="text-xs text-muted-foreground">{user.email}</span>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-1.5 text-sm font-medium transition hover:bg-secondary disabled:opacity-60"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">{t('common.logout')}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
