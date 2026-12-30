import bcrypt from 'bcryptjs';
import prisma from '@/lib/db';

/**
 * Seed script.
 * Run with:  npx prisma db seed
 * (requires "seed": "tsx prisma/seed.ts" in package.json prisma section)
 *
 * This creates:
 *   - Canonical Permission records
 *   - Built-in Roles (SUPER_ADMIN, ADMIN, EDITOR, USER) with permissions
 *   - Default ThemeSetting
 *   - First SUPER_ADMIN user (from env vars, optional)
 *
 * Safe to re-run: it is idempotent (upsert / unique constraints).
 */

const PERMISSIONS = [
  // Users
  { name: 'users:read', label: 'View users', module: 'users', action: 'read', description: 'List and view user accounts' },
  { name: 'users:create', label: 'Create users', module: 'users', action: 'create', description: 'Create new user accounts' },
  { name: 'users:update', label: 'Edit users', module: 'users', action: 'update', description: 'Edit user accounts' },
  { name: 'users:delete', label: 'Delete users', module: 'users', action: 'delete', description: 'Delete user accounts' },
  // Roles
  { name: 'roles:read', label: 'View roles', module: 'roles', action: 'read', description: 'List and view roles' },
  { name: 'roles:write', label: 'Manage roles', module: 'roles', action: 'manage', description: 'Create, update and delete roles' },
  // Theme
  { name: 'theme:read', label: 'View theme', module: 'theme', action: 'read', description: 'View theme settings' },
  { name: 'theme:write', label: 'Edit theme', module: 'theme', action: 'write', description: 'Edit theme settings' },
  // Website settings
  { name: 'settings:read', label: 'View settings', module: 'settings', action: 'read', description: 'View website settings' },
  { name: 'settings:write', label: 'Edit settings', module: 'settings', action: 'write', description: 'Edit website settings' },
  // Portfolio content
  { name: 'content:read', label: 'View portfolio content', module: 'content', action: 'read', description: 'View editable portfolio content' },
  { name: 'content:write', label: 'Edit portfolio content', module: 'content', action: 'write', description: 'Edit portfolio texts and sections' },
  // Team members
  { name: 'team:read', label: 'View team members', module: 'team', action: 'read', description: 'View team members' },
  { name: 'team:write', label: 'Manage team members', module: 'team', action: 'write', description: 'Create, update and delete team members' },
  // Activity logs
  { name: 'activity-logs:read', label: 'View activity logs', module: 'activity-logs', action: 'read', description: 'View activity / audit log' },
];

const ROLE_DEFINITIONS = [
  {
    name: 'SUPER_ADMIN',
    description: 'Full administrative privileges over the entire system',
    isSystem: true,
    permissions: PERMISSIONS.map((p) => p.name),
  },
  {
    name: 'ADMIN',
    description: 'Administrator with broad but limited privileges',
    isSystem: true,
    permissions: [
      'users:read', 'users:update',
      'roles:read',
      'theme:read', 'theme:write',
      'settings:read', 'settings:write',
      'content:read', 'content:write',
      'team:read', 'team:write',
      'activity-logs:read',
    ],
  },
  {
    name: 'EDITOR',
    description: 'Content editor with read access to most areas',
    isSystem: true,
    permissions: [
      'users:read',
      'theme:read',
      'settings:read',
      'content:read', 'content:write',
      'team:read', 'team:write',
    ],
  },
  {
    name: 'USER',
    description: 'Standard website user',
    isSystem: false,
    permissions: [],
  },
];

async function main() {
  console.log('🌱 Seeding database...');

  // 1. Permissions (idempotent by unique name)
  for (const perm of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { name: perm.name },
      update: {
        label: perm.label,
        module: perm.module,
        action: perm.action,
        description: perm.description,
      },
      create: perm,
    });
  }
  console.log(`✅ Permissions: ${PERMISSIONS.length}`);

  // 2. Roles (idempotent by unique name)
  for (const role of ROLE_DEFINITIONS) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: {
        description: role.description,
        isSystem: role.isSystem,
        permissions: JSON.stringify(role.permissions),
      },
      create: {
        name: role.name,
        description: role.description,
        isSystem: role.isSystem,
        permissions: JSON.stringify(role.permissions),
      },
    });
  }
  console.log(`✅ Roles: ${ROLE_DEFINITIONS.length}`);

  // 3. Default theme setting (single row, idempotent by id)
  const defaultThemeId = 'default-theme';
  await prisma.themeSetting.upsert({
    where: { id: defaultThemeId },
    update: {},
    create: {
      id: defaultThemeId,
    },
  });
  console.log('✅ Default theme setting');

  // 3b. Default team members (only if the table is empty, so admin edits are preserved).
  const teamCount = await prisma.teamMember.count();
  if (teamCount === 0) {
    await prisma.teamMember.createMany({
      data: [
        {
          slug: 'muhand-essam',
          nameAr: 'مهند عصام',
          nameEn: 'Muhand Essam',
          roleAr: 'المؤسس المشارك والرئيس التنفيذي',
          roleEn: 'Co-Founder & CEO',
          bioAr: 'مهندس برمجيات ورائد أعمال، يقود Lyvo Shop نحو مستقبل التجارة الإلكترونية في مصر.',
          bioEn: 'Software engineer and entrepreneur, leading Lyvo Shop towards the future of e-commerce in Egypt.',
          image: '/images/team/placeholder.jpg',
          linkedin: 'https://www.linkedin.com/in/muhand-essam',
          published: true,
          sortOrder: 1,
        },
      ],
    });
    console.log('✅ Default team member seeded');
  }

  // 4. First SUPER_ADMIN (optional, from env). Never hardcode production credentials.
  const adminUsername = process.env.SEED_ADMIN_USERNAME || null;
  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const adminName = process.env.SEED_ADMIN_NAME || 'Super Admin';

  if (adminEmail && adminPassword) {
    const existing = await prisma.user.findUnique({ where: { email: adminEmail } });
    if (!existing) {
      const hashed = await bcrypt.hash(adminPassword, 12);
      await prisma.user.create({
        data: {
          username: adminUsername,
          name: adminName,
          email: adminEmail,
          password: hashed,
          role: 'SUPER_ADMIN',
          isActive: true,
        },
      });
      console.log(`✅ SUPER_ADMIN created: ${adminEmail}${adminUsername ? ` (username: ${adminUsername})` : ''}`);
    } else {
      if (adminUsername && !existing.username) {
        await prisma.user.update({
          where: { id: existing.id },
          data: { username: adminUsername },
        });
      }
      console.log(`ℹ️  SUPER_ADMIN already exists: ${adminEmail}`);
    }
  } else {
    console.log('ℹ️  No SEED_ADMIN_EMAIL/PASSWORD set — skipping admin user creation.');
  }

  console.log('🎉 Seed complete.');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
