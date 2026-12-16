import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { authenticateAdmin } from '@/lib/auth';
import { getIntegration } from '@/lib/store/membership';
import { isGoogleConnected, isGoogleOAuthConfigured } from '@/lib/google';

// GET /api/integrations/google/status — honest connection status (no secrets)
export async function GET(request: NextRequest) {
  if (!(await authenticateAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const integration = getIntegration();
  return NextResponse.json({
    oauthConfigured: isGoogleOAuthConfigured(),
    connected: isGoogleConnected(),
    googleFormId: integration.googleFormId,
    googleFormUrl: integration.googleFormUrl,
    lastSyncAt: integration.lastSyncAt,
    lastSyncStatus: integration.lastSyncStatus,
    submissionMode: integration.googleFormUrl ? 'google-form' : 'website-form',
  });
}
