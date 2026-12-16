import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { authenticateAdmin } from '@/lib/auth';
import { handleOAuthCallback, saveRefreshToken } from '@/lib/google';
import { saveIntegration } from '@/lib/store/membership';
import { STATE_COOKIE } from '../auth/route';

// GET /api/integrations/google/callback — exchange code, store refresh token server-side
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const expectedState = request.cookies.get(STATE_COOKIE)?.value;

  const fail = (msg: string) =>
    NextResponse.redirect(new URL(`/admin?tab=integrations&error=${encodeURIComponent(msg)}`, url.origin));

  if (!(await authenticateAdmin(request))) return fail('Admin session required to connect Google.');
  if (!code) return fail('Missing authorization code from Google.');
  if (!state || !expectedState || state !== expectedState) return fail('Invalid OAuth state. Please try connecting again.');

  const { refreshToken, error } = await handleOAuthCallback(code);
  if (error || !refreshToken) {
    return fail(error || 'Google did not return a refresh token. Revoke prior access at myaccount.google.com/permissions and try again.');
  }

  saveRefreshToken(refreshToken);
  saveIntegration({ lastSyncStatus: 'Google account connected. Sync the published form to finish setup.' });
  const res = NextResponse.redirect(new URL('/admin?tab=integrations&connected=1', url.origin));
  res.cookies.delete(STATE_COOKIE);
  return res;
}
