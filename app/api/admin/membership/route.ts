import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { authenticateAdmin } from '@/lib/auth';
import {
  getDraftForm,
  getPublishedForm,
  getIntegration,
  getApplications,
  sanitizeForm,
  saveDraft,
} from '@/lib/store/membership';
import { isGoogleConnected, isGoogleOAuthConfigured } from '@/lib/google';

// GET /api/admin/membership — draft + published form, integration summary
export async function GET(request: NextRequest) {
  if (!(await authenticateAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json({
    draft: getDraftForm(),
    published: getPublishedForm(),
    integration: getIntegration(),
    google: {
      oauthConfigured: isGoogleOAuthConfigured(),
      connected: isGoogleConnected(),
    },
    applicationsCount: getApplications().length,
  });
}

// PUT /api/admin/membership — save draft form (does not affect the live form)
export async function PUT(request: NextRequest) {
  if (!(await authenticateAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  const form = sanitizeForm(body);
  if (!form) {
    return NextResponse.json({ error: 'Invalid form payload.' }, { status: 400 });
  }
  for (const q of form.questions) {
    if ((q.type === 'multiple_choice' || q.type === 'checkboxes' || q.type === 'dropdown') && q.options.length === 0) {
      return NextResponse.json(
        { error: `Question "${q.label}" needs at least one option.` },
        { status: 400 }
      );
    }
  }
  return NextResponse.json({ draft: saveDraft(form) });
}
