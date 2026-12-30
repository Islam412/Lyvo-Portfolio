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
      if (fileRef.current) fileRef.current.value = '';
      return;
    }
    if (file.size > MAX_BYTES) {
      setError(t('imageInput.tooLarge'));
      if (fileRef.current) fileRef.current.value = '';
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
    <div className="space-y-3">
      <div className="flex flex-wrap items-start gap-3">
        <label
          className={`group relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-secondary/30 text-muted-foreground transition ${
            disabled || uploading ? 'cursor-not-allowed opacity-70' : 'cursor-pointer hover:border-primary hover:bg-primary/5'
          }`}
        >
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImageIcon className="h-7 w-7" />
          )}
          {!disabled ? (
            <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-[11px] font-medium text-white opacity-0 transition group-hover:opacity-100">
              {uploading ? t('imageInput.uploading') : t('imageInput.changeImage')}
            </span>
          ) : null}
        </label>

        <div className="flex min-w-[200px] flex-1 flex-col items-start gap-2">
          <label
            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition hover:bg-secondary ${
              disabled || uploading ? 'pointer-events-none opacity-60' : ''
            }`}
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {uploading ? t('imageInput.uploading') : t('imageInput.fromDevice')}
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
              className="sr-only"
              disabled={disabled || uploading}
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </label>

          {value ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="max-w-[260px] truncate text-xs text-muted-foreground" dir="ltr">
                {value}
              </span>
              {!disabled ? (
                <button
                  type="button"
                  onClick={() => onChange('')}
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs text-destructive transition hover:bg-destructive/10"
                  title={t('imageInput.remove')}
                  aria-label={t('imageInput.remove')}
                >
                  <X className="h-3.5 w-3.5" />
                  {t('imageInput.remove')}
                </button>
              ) : null}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">{t('imageInput.hint')}</p>
          )}

          {error ? <p className="text-xs text-destructive">{error}</p> : null}
        </div>
      </div>

      <div>
        <label htmlFor={id ?? undefined} className="mb-1 block text-[11px] text-muted-foreground">
          {t('imageInput.orUrl')}
        </label>
        <input
          id={id}
          dir="ltr"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          className={adminInput}
          placeholder={placeholder ?? t('imageInput.urlPlaceholder')}
        />
      </div>
    </div>
  );
}
