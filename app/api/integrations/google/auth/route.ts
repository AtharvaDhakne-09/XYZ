import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import crypto from 'crypto';
import { authenticateAdmin } from '@/lib/auth';
import { buildAuthUrl, isGoogleOAuthConfigured } from '@/lib/google';

export const STATE_COOKIE = 'google_oauth_state';

// GET /api/integrations/google/auth — start Google OAuth (admin only)
export async function GET(request: NextRequest) {
  if (!(await authenticateAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isGoogleOAuthConfigured()) {
    return NextResponse.json(
      { error: 'Google OAuth is not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET (see GOOGLE_FORMS_SETUP.md).' },
      { status: 503 }
    );
  }
  const state = crypto.randomBytes(24).toString('hex');
  const res = NextResponse.redirect(buildAuthUrl(state));
  res.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 10 * 60,
  });
  return res;
}
