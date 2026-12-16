import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { authenticateAdmin } from '@/lib/auth';
import { clearRefreshToken } from '@/lib/google';
import { saveIntegration } from '@/lib/store/membership';

// POST /api/integrations/google/disconnect — remove stored refresh token
export async function POST(request: NextRequest) {
  if (!(await authenticateAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  clearRefreshToken();
  saveIntegration({ lastSyncStatus: 'Google account disconnected.' });
  return NextResponse.json({ ok: true });
}
