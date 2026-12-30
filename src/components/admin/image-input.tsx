'use client';

import { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ImageIcon, Loader2, Upload, X } from 'lucide-react';
import { adminInput } from './ui';

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif', 'image/avif'];
const MAX_BYTES = 5 * 1024 * 1024;

export function ImageInput({
  id,
  value,
  onChange,
  disabled = false,
  folder = 'general',
  placeholder,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  folder?: 'general' | 'site' | 'team';
  placeholder?: string;
}) {
  const t = useTranslations('Admin');
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File | undefined) {
    if (!file || disabled) return;
    setError(null);

    if (!ALLOWED_TYPES.includes(file.type.toLowerCase())) {
      setError(t('imageInput.invalidType'));
      return;
    }
    if (file.size > MAX_BYTES) {
      setError(t('imageInput.tooLarge'));
      return;
    }

    setUploading(true);
    try {
      const body = new FormData();
      body.append('file', file);
      body.append('folder', folder);
      const res = await fetch('/api/admin/upload', { method: 'POST', body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        setError(data.error || t('imageInput.error'));
        return;
      }
      onChange(data.url);
    } catch {
      setError(t('imageInput.error'));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  return (
    <div className="space-y-2">
      {value ? (
        <div className="relative inline-flex items-center gap-3 rounded-xl border border-border bg-secondary/40 p-2 pe-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt=""
            className="h-16 w-16 rounded-lg border border-border bg-background object-contain"
          />
          <span className="max-w-[220px] truncate text-xs text-muted-foreground" dir="ltr">
            {value}
          </span>
          {!disabled ? (
            <button
              type="button"
              onClick={() => onChange('')}
              className="absolute end-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
              title={t('imageInput.remove')}
              aria-label={t('imageInput.remove')}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      ) : (
        <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-dashed border-border bg-secondary/30 text-muted-foreground">
          <ImageIcon className="h-6 w-6" />
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={id}
          dir="ltr"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          className={adminInput}
          placeholder={placeholder ?? t('imageInput.urlPlaceholder')}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={disabled || uploading}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-60"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {uploading ? t('imageInput.uploading') : t('imageInput.fromDevice')}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>

      {error ? (
        <p className="text-xs text-destructive">{error}</p>
      ) : (
        <p className="text-[11px] text-muted-foreground">{t('imageInput.hint')}</p>
      )}
    </div>
  );
}
