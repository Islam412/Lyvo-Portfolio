import { getCurrentUser, requirePermission } from '@/lib/auth';
import { getAllSectionItems } from '@/lib/sections';
import { SectionsManager } from '@/components/admin/sections-manager';

export const dynamic = 'force-dynamic';

export default async function AdminSectionsPage() {
  await requirePermission('content:read');
  const currentUser = await getCurrentUser();
  const canWrite = currentUser?.permissions.includes('content:write') ?? false;
  const items = await getAllSectionItems();

  return <SectionsManager initialItems={items} canWrite={canWrite} />;
}
