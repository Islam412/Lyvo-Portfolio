import prisma from '@/lib/db';
import { getCurrentUser, requirePermission } from '@/lib/auth';
import { normalizeTheme, type ThemeValues } from '@/lib/theme';
import { ThemeForm } from '@/components/admin/theme-form';

export const dynamic = 'force-dynamic';

export default async function AdminThemePage() {
  await requirePermission('theme:read');
  const currentUser = await getCurrentUser();
  const canWrite = currentUser?.permissions.includes('theme:write') ?? false;

  const theme =
    (await prisma.themeSetting.findUnique({ where: { id: 'default-theme' } })) ??
    (await prisma.themeSetting.create({ data: { id: 'default-theme' } }));

  const initial: ThemeValues = normalizeTheme(theme);

  return <ThemeForm initial={initial} canWrite={canWrite} />;
}
