import prisma from '@/lib/db';
import { getCurrentUser, requirePermission } from '@/lib/auth';
import { TeamManager } from '@/components/admin/team-manager';

export const dynamic = 'force-dynamic';

export default async function AdminTeamPage() {
  await requirePermission('team:read');
  const currentUser = await getCurrentUser();
  const canWrite = currentUser?.permissions.includes('team:write') ?? false;

  const rows = await prisma.teamMember.findMany({
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  });

  const members = rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    nameAr: row.nameAr,
    nameEn: row.nameEn,
    roleAr: row.roleAr,
    roleEn: row.roleEn,
    bioAr: row.bioAr,
    bioEn: row.bioEn,
    image: row.image,
    linkedin: row.linkedin,
    published: row.published,
    sortOrder: row.sortOrder,
  }));

  return <TeamManager initialMembers={members} canWrite={canWrite} />;
}
