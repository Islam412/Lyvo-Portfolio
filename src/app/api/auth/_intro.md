import { NextResponse } from 'next/server';
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextRequest } from 'next/server';

/**
 * Authentication API routes for the Lyvo-Portfolio admin dashboard.
 *
 * - POST   /api/auth/login    - validate credentials, issue HttpOnly JWT cookie
 * - POST   /api/auth/logout   - clear session cookie
 * - GET    /api/auth/me       - return current authenticated user
 *
 * Session is a signed JWT (HS256) stored in an HttpOnly cookie named `lyvo_session`.
 * Never trust client-supplied roles/permissions; they are always resolved server-side.
 */

export const runtime = 'nodejs';
