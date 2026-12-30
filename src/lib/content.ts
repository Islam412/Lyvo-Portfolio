import arMessages from '../../messages/ar.json';
import enMessages from '../../messages/en.json';
import prisma from './db';

export type ContentLocale = 'ar' | 'en';

type MessageTree = Record<string, unknown>;

const DEFAULT_BY_LOCALE: Record<ContentLocale, MessageTree> = {
  ar: arMessages as unknown as MessageTree,
  en: enMessages as unknown as MessageTree,
};

export const CONTENT_LOCALES: ContentLocale[] = ['ar', 'en'];

export function flattenMessages(tree: MessageTree, prefix = '', out: Record<string, string> = {}) {
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      flattenMessages(value as MessageTree, path, out);
    } else if (typeof value === 'string') {
      out[path] = value;
    }
  }
  return out;
}

export function setDeep(tree: MessageTree, path: string, value: string) {
  const parts = path.split('.');
  let node: Record<string, unknown> = tree;
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    const next = node[part];
    if (!next || typeof next !== 'object' || Array.isArray(next)) {
      node[part] = {};
    }
    node = node[part] as Record<string, unknown>;
  }
  node[parts[parts.length - 1]] = value;
}

export function flattenLeaves(tree: MessageTree) {
  const out: Record<string, string> = {};
  flattenMessages(tree, '', out);
  return out;
}

const PUBLIC_NAMESPACES = new Set([
  'Header',
  'Footer',
  'Home',
  'About',
  'Services',
  'Team',
  'Careers',
  'Contact',
  'Sellers',
]);

export function isEditableKey(key: string): boolean {
  const ns = key.split('.')[0];
  if (!PUBLIC_NAMESPACES.has(ns)) return false;
  const flat = flattenLeaves(DEFAULT_BY_LOCALE.ar);
  return typeof flat[key] === 'string';
}

export function sanitizeContentValue(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  return value.replace(/[<>]/g, '').slice(0, 5000);
}

export async function getOverrides(locale: ContentLocale): Promise<Record<string, string>> {
  try {
    const rows = await prisma.contentOverride.findMany({ where: { locale } });
    const out: Record<string, string> = {};
    for (const row of rows) out[row.key] = row.value;
    return out;
  } catch {
    return {};
  }
}

export function applyOverrides(messages: MessageTree, overrides: Record<string, string>): MessageTree {
  const clone = JSON.parse(JSON.stringify(messages)) as MessageTree;
  for (const [key, value] of Object.entries(overrides)) {
    if (!isEditableKey(key)) continue;
    setDeep(clone, key, value);
  }
  return clone;
}

export async function getMergedMessages(locale: string): Promise<MessageTree> {
  const loc: ContentLocale = locale === 'en' ? 'en' : 'ar';
  const base = DEFAULT_BY_LOCALE[loc];
  const overrides = await getOverrides(loc);
  if (Object.keys(overrides).length === 0) return base;
  return applyOverrides(base, overrides);
}

export type ContentEntry = {
  key: string;
  namespace: string;
  field: string;
  ar: string;
  en: string;
  overrideAr: string | null;
  overrideEn: string | null;
};

export async function listContentEntries(): Promise<ContentEntry[]> {
  const flatAr = flattenLeaves(DEFAULT_BY_LOCALE.ar);
  const flatEn = flattenLeaves(DEFAULT_BY_LOCALE.en);
  const [rows] = await Promise.all([
    prisma.contentOverride.findMany().catch(() => [] as { locale: string; key: string; value: string }[]),
  ]);

  const overrideMap: Record<string, Record<string, string>> = { ar: {}, en: {} };
  for (const row of rows) {
    if (row.locale === 'ar' || row.locale === 'en') overrideMap[row.locale][row.key] = row.value;
  }

  const keys = Object.keys(flatAr).filter((key) => isEditableKey(key));
  return keys.map((key) => {
    const [namespace, ...rest] = key.split('.');
    return {
      key,
      namespace,
      field: rest.join('.'),
      ar: flatAr[key] ?? '',
      en: flatEn[key] ?? '',
      overrideAr: overrideMap.ar[key] ?? null,
      overrideEn: overrideMap.en[key] ?? null,
    };
  });
}
