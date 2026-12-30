import { NextResponse } from 'next/server';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { requireApiUser, jsonError } from '@/lib/api-auth';
import { logActivity, getRequestIp } from '@/lib/activity';

export const dynamic = 'force-dynamic';

const MAX_SIZE = 5 * 1024 * 1024;
const FOLDERS = new Set(['general', 'site', 'team']);

type ImageType = { ext: string; matches: (b: Buffer) => boolean };

const IMAGE_TYPES: Record<string, ImageType> = {
  'image/jpeg': {
    ext: 'jpg',
    matches: (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  'image/png': {
    ext: 'png',
    matches: (b) =>
      b.length > 8 &&
      b[0] === 0x89 &&
      b[1] === 0x50 &&
      b[2] === 0x4e &&
      b[3] === 0x47 &&
      b[4] === 0x0d &&
      b[5] === 0x0a &&
      b[6] === 0x1a &&
      b[7] === 0x0a,
  },
  'image/gif': {
    ext: 'gif',
    matches: (b) => b.length > 6 && b.subarray(0, 4).toString('ascii') === 'GIF8',
  },
  'image/webp': {
    ext: 'webp',
    matches: (b) =>
      b.length > 12 &&
      b.subarray(0, 4).toString('ascii') === 'RIFF' &&
      b.subarray(8, 12).toString('ascii') === 'WEBP',
  },
  'image/avif': {
    ext: 'avif',
    matches: (b) => {
      if (b.length < 12) return false;
      const brand = b.subarray(8, 12).toString('ascii');
      return b.subarray(4, 8).toString('ascii') === 'ftyp' && (brand === 'avif' || brand === 'avis');
    },
  },
};

export async function POST(req: Request) {
  const guard = await requireApiUser();
  if (!guard.user) return guard.response;

  const allowed = ['content:write', 'team:write', 'settings:write', 'theme:write'];
  if (!guard.user.permissions.some((permission) => allowed.includes(permission))) {
    return jsonError('Forbidden', 403);
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return jsonError('Invalid upload request');
  }

  const file = form.get('file');
  if (!(file instanceof File)) {
    return jsonError('No file uploaded');
  }
  if (file.size <= 0) {
    return jsonError('File is empty');
  }
  if (file.size > MAX_SIZE) {
    return jsonError('Image is larger than 5MB', 413);
  }

  const declared = file.type === 'image/jpg' ? 'image/jpeg' : file.type;
  const type = IMAGE_TYPES[declared];
  if (!type) {
    return jsonError('Unsupported image type. Use PNG, JPG, WEBP, GIF or AVIF.');
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!type.matches(buffer)) {
    return jsonError('File content does not match its image type.');
  }

  const requestedFolder = typeof form.get('folder') === 'string' ? String(form.get('folder')) : '';
  const folder = FOLDERS.has(requestedFolder) ? requestedFolder : 'general';

  const dir = path.join(process.cwd(), 'public', 'uploads', folder);
  const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${type.ext}`;
  const url = `/uploads/${folder}/${filename}`;

  try {
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, filename), buffer);
  } catch {
    return jsonError('Could not save the image', 500);
  }

  await logActivity({
    userId: guard.user.id,
    action: 'media.upload',
    entity: 'Media',
    entityId: url,
    details: { folder, size: file.size, type: declared },
    ipAddress: getRequestIp(req),
  });

  return NextResponse.json({ success: true, url, filename, size: file.size }, { status: 201 });
}
