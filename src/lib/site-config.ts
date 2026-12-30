import prisma from './db';
import {
  DEFAULT_SITE_CONFIG,
  SITE_CONFIG_KEY,
  normalizeSiteConfig,
  type SiteConfig,
} from './site-config-shared';

export { DEFAULT_SITE_CONFIG, SITE_CONFIG_KEY, normalizeSiteConfig };
export type { SiteConfig };

export async function getSiteConfig(): Promise<SiteConfig> {
  try {
    const row = await prisma.websiteSetting.findUnique({ where: { key: SITE_CONFIG_KEY } });
    if (!row) return DEFAULT_SITE_CONFIG;
    const parsed = JSON.parse(row.value);
    return normalizeSiteConfig(parsed ?? {});
  } catch {
    return DEFAULT_SITE_CONFIG;
  }
}

export async function saveSiteConfig(config: SiteConfig): Promise<SiteConfig> {
  const normalized = normalizeSiteConfig(config);
  await prisma.websiteSetting.upsert({
    where: { key: SITE_CONFIG_KEY },
    create: {
      key: SITE_CONFIG_KEY,
      value: JSON.stringify(normalized),
      description: 'Portfolio site configuration',
    },
    update: { value: JSON.stringify(normalized), description: 'Portfolio site configuration' },
  });
  return normalized;
}
