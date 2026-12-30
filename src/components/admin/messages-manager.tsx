'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { Mail, MailOpen, X } from 'lucide-react';
import { adminCard } from './ui';

export type ContactMessageRow = {
  id: string;
  name: string;
  email: string;
  message: string;
  locale: string;
  isRead: boolean;
  createdAt: string;
};

export function MessagesManager({
  initialMessages,
  canWrite,
}: {
  initialMessages: ContactMessageRow[];
  canWrite: boolean;
}) {
  const t = useTranslations('Admin');
  const locale = useLocale();
  const router = useRouter();
  const [messages, setMessages] = useState<ContactMessageRow[]>(initialMessages);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function formatDate(value: string) {
    try {
      return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(value));
    } catch {
      return value;
    }
  }

  async function remove(message: ContactMessageRow) {
    if (!canWrite) return;
    if (!window.confirm(t('messages.deleteConfirm'))) return;
    setBusyId(message.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/messages/${message.id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || t('common.error'));
        return;
      }
      setMessages((prev) => prev.filter((item) => item.id !== message.id));
      router.refresh();
    } catch {
      setError(t('common.error'));
    } finally {
      setBusyId(null);
    }
  }

  async function toggleRead(message: ContactMessageRow) {
    if (!canWrite) return;
    setBusyId(message.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/messages/${message.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRead: !message.isRead }),
      });
      if (res.ok) {
        const data = await res.json();
        setMessages((prev) => prev.map((item) => (item.id === message.id ? data.message : item)));
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t('messages.title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('messages.subtitle')}</p>
      </div>

      {error ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      {messages.length === 0 ? (
        <div className={`${adminCard} p-8 text-center text-sm text-muted-foreground`}>
          {t('messages.empty')}
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`${adminCard} relative p-4 ${message.isRead ? '' : 'border-primary/40'}`}
            >
              {canWrite ? (
                <button
                  type="button"
                  onClick={() => remove(message)}
                  disabled={busyId === message.id}
                  className="absolute end-3 top-3 inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                  title={t('common.delete')}
                  aria-label={t('common.delete')}
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
              <div className="pe-8">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold">{message.name}</p>
                  <a href={`mailto:${message.email}`} className="font-mono text-xs text-primary" dir="ltr">
                    {message.email}
                  </a>
                  {!message.isRead ? (
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                      {t('messages.unread')}
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm text-foreground/90" dir="auto">
                  {message.message}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <span className="text-[11px] text-muted-foreground">{formatDate(message.createdAt)}</span>
                  {canWrite ? (
                    <button
                      type="button"
                      onClick={() => toggleRead(message)}
                      disabled={busyId === message.id}
                      className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs hover:bg-secondary disabled:opacity-50"
                    >
                      {message.isRead ? <Mail className="h-3 w-3" /> : <MailOpen className="h-3 w-3" />}
                      {message.isRead ? t('messages.markUnread') : t('messages.markRead')}
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
