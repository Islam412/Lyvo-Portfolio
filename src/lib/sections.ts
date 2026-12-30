import prisma from './db';

export const SECTION_KINDS = ['services', 'about', 'stats', 'seller_benefits', 'jobs'] as const;
export type SectionKind = (typeof SECTION_KINDS)[number];

export const SECTION_KIND_LABELS: Record<SectionKind, { ar: string; en: string }> = {
  services: { ar: 'الخدمات', en: 'Services' },
  about: { ar: 'بطاقات عن الشركة', en: 'About cards' },
  stats: { ar: 'إحصائيات الرئيسية', en: 'Home stats' },
  seller_benefits: { ar: 'مزايا البائعين', en: 'Seller benefits' },
  jobs: { ar: 'الوظائف المتاحة', en: 'Job openings' },
};

export type SectionItemDTO = {
  id: string;
  kind: SectionKind;
  icon: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  prefix: string;
  value: string;
  suffix: string;
  link: string;
  metaAr: string;
  metaEn: string;
  published: boolean;
  sortOrder: number;
};

function toDTO(row: {
  id: string;
  kind: string;
  icon: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  prefix: string;
  value: string;
  suffix: string;
  link: string;
  metaAr: string;
  metaEn: string;
  published: boolean;
  sortOrder: number;
}): SectionItemDTO {
  return {
    id: row.id,
    kind: (SECTION_KINDS.includes(row.kind as SectionKind) ? row.kind : 'services') as SectionKind,
    icon: row.icon,
    titleAr: row.titleAr,
    titleEn: row.titleEn,
    descAr: row.descAr,
    descEn: row.descEn,
    prefix: row.prefix,
    value: row.value,
    suffix: row.suffix,
    link: row.link,
    metaAr: row.metaAr,
    metaEn: row.metaEn,
    published: row.published,
    sortOrder: row.sortOrder,
  };
}

export async function getSectionItems(kind?: SectionKind): Promise<SectionItemDTO[]> {
  try {
    const rows = await prisma.sectionItem.findMany({
      where: {
        published: true,
        ...(kind ? { kind } : {}),
      },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    return rows.map(toDTO);
  } catch {
    return [];
  }
}

export async function getAllSectionItems(): Promise<SectionItemDTO[]> {
  try {
    const rows = await prisma.sectionItem.findMany({
      orderBy: [{ kind: 'asc' }, { sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    return rows.map(toDTO);
  } catch {
    return [];
  }
}

export function isSectionKind(value: unknown): value is SectionKind {
  return typeof value === 'string' && (SECTION_KINDS as readonly string[]).includes(value);
}

const SECTION_FIELD_MAX: Record<string, number> = {
  icon: 60,
  titleAr: 300,
  titleEn: 300,
  descAr: 3000,
  descEn: 3000,
  prefix: 20,
  value: 40,
  suffix: 20,
  link: 500,
  metaAr: 200,
  metaEn: 200,
};

export function cleanSectionField(field: string, value: unknown): string {
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  return String(value).replace(/[<>]/g, '').trim().slice(0, SECTION_FIELD_MAX[field] ?? 500);
}
