import prisma from './db';

export type TeamMemberDTO = {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  roleAr: string;
  roleEn: string;
  bioAr: string;
  bioEn: string;
  image: string;
  linkedin: string;
  published: boolean;
  sortOrder: number;
};

export async function getPublishedTeam(): Promise<TeamMemberDTO[]> {
  try {
    const rows = await prisma.teamMember.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    return rows.map((row) => ({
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
  } catch {
    return [];
  }
}
