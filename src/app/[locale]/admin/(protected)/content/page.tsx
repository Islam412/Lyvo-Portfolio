import { getCurrentUser, requirePermission } from '@/lib/auth';
import { listContentEntries } from '@/lib/content';
import { ContentManager } from '@/components/admin/content-manager';

export const dynamic = 'force-dynamic';

export default async function AdminContentPage() {
  await requirePermission('content:read');
  const currentUser = await getCurrentUser();
  const canWrite = currentUser?.permissions.includes('content:write') ?? false;
  const entries = await listContentEntries();

  return <ContentManager initialEntries={entries} canWrite={canWrite} />;
}
