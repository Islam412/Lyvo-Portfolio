import { getCurrentUser, requirePermission } from '@/lib/auth';
import { getSiteConfig } from '@/lib/site-config';
import { SiteForm } from '@/components/admin/site-form';

export const dynamic = 'force-dynamic';

export default async function AdminSitePage() {
  await requirePermission('settings:read');
  const currentUser = await getCurrentUser();
  const canWrite = currentUser?.permissions.includes('settings:write') ?? false;
  const config = await getSiteConfig();

  return <SiteForm initial={config} canWrite={canWrite} />;
}
