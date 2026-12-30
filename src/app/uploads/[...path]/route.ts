import { NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';

const CONTENT_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
};

/**
 * Serves media uploaded at runtime from public/uploads. Next.js production
 * only serves public files that existed at build time, so uploads need their
 * own handler to be reachable without rebuilding.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await params;
  const parts = segments ?? [];

  // Only allow a known folder + a plain file name (no traversal, no nesting).
  if (parts.length !== 2) {
    return new NextResponse('Not found', { status: 404 });
  }
  const [folder, filename] = parts;
  if (!['general', 'site', 'team'].includes(folder)) {
    return new NextResponse('Not found', { status: 404 });
  }
  if (!/^[A-Za-z0-9._-]+$/.test(filename) || filename.includes('..')) {
    return new NextResponse('Not found', { status: 404 });
  }

  const ext = path.extname(filename).toLowerCase();
  const contentType = CONTENT_TYPES[ext];
  if (!contentType) {
    return new NextResponse('Not found', { status: 404 });
  }

  const root = path.join(process.cwd(), 'public', 'uploads');
  const filePath = path.join(root, folder, filename);
  if (!filePath.startsWith(root + path.sep)) {
    return new NextResponse('Not found', { status: 404 });
  }

  try {
    const data = await readFile(filePath);
    return new NextResponse(new Uint8Array(data), {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Length': String(data.length),
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return new NextResponse('Not found', { status: 404 });
  }
}
