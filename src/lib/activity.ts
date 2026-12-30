import prisma from '@/lib/db';

export type ActivityInput = {
  userId?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  details?: unknown;
  ipAddress?: string | null;
};

/**
 * Persist an audit-log entry. Never throws so that logging failures
 * cannot break the main request flow.
 */
export async function logActivity(input: ActivityInput): Promise<void> {
  try {
    await prisma.activityLog.create({
      data: {
        userId: input.userId ?? null,
        action: input.action,
        entity: input.entity,
        entityId: input.entityId ?? null,
        details:
          input.details === undefined || input.details === null
            ? null
            : typeof input.details === 'string'
              ? input.details
              : JSON.stringify(input.details),
        ipAddress: input.ipAddress ?? null,
      },
    });
  } catch (error) {
    console.error('[activity] failed to write log entry:', error);
  }
}

export function getRequestIp(req: Request): string | null {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]?.trim() || null;
  return req.headers.get('x-real-ip') || null;
}
