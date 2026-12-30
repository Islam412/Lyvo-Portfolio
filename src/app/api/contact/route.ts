import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { jsonError } from '@/lib/api-auth';

export const dynamic = 'force-dynamic';

function clean(value: unknown, max: number): string {
  return typeof value === 'string' ? value.replace(/[<>]/g, '').trim().slice(0, max) : '';
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return jsonError('Invalid request body');
  }

  const name = clean(body.name, 120);
  const email = clean(body.email, 200);
  const message = clean(body.message, 3000);
  const locale = body.locale === 'en' ? 'en' : 'ar';

  if (!name || !email || !message) {
    return jsonError('Name, email and message are required');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonError('Invalid email address');
  }

  try {
    const saved = await prisma.contactMessage.create({
      data: { name, email, message, locale },
    });
    return NextResponse.json({ success: true, id: saved.id }, { status: 201 });
  } catch {
    return jsonError('Could not save message', 500);
  }
}
