import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { authenticateAdmin } from '@/lib/auth';
import { getPublishedForm, saveIntegration } from '@/lib/store/membership';
import { isGoogleConnected, syncFormToGoogle } from '@/lib/google';

// POST /api/integrations/google/sync — mirror published questions into the Google Form
export async function POST(request: NextRequest) {
  if (!(await authenticateAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const form = getPublishedForm();
  const { getIntegration } = await import('@/lib/store/membership');
  const { googleFormId } = getIntegration();

  if (!isGoogleConnected()) {
    const msg = 'Google account not connected. Complete “Connect Google Account” first.';
    saveIntegration({ lastSyncStatus: msg });
    return NextResponse.json({ error: msg }, { status: 400 });
  }
  if (!googleFormId) {
    const msg = 'No Google Form ID configured. Add one in the integration settings.';
    saveIntegration({ lastSyncStatus: msg });
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  try {
    const count = await syncFormToGoogle(form, googleFormId);
    const at = new Date().toISOString();
    saveIntegration({ lastSyncAt: at, lastSyncStatus: `Synced ${count} question(s) successfully.` });
    return NextResponse.json({ ok: true, syncedQuestions: count, lastSyncAt: at });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Google sync failed.';
    saveIntegration({ lastSyncStatus: `Sync failed: ${msg}` });
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
