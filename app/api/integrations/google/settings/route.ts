import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { authenticateAdmin } from '@/lib/auth';
import { saveIntegration } from '@/lib/store/membership';

// POST /api/integrations/google/settings — save Google Form ID / URL
export async function POST(request: NextRequest) {
  if (!(await authenticateAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const body = await request.json().catch(() => ({}));
  let googleFormId = String(body.googleFormId || '').trim();
  const googleFormUrl = String(body.googleFormUrl || '').trim();

  // Accept a pasted Google Forms URL and extract the ID from it.
  if (!googleFormId && googleFormUrl) {
    const match = googleFormUrl.match(/\/forms\/d\/([^/]+)/);
    if (match) googleFormId = match[1];
  }
  if (googleFormUrl && !/^https:\/\//i.test(googleFormUrl)) {
    return NextResponse.json({ error: 'Google Form URL must start with https://' }, { status: 400 });
  }

  const integration = saveIntegration({ googleFormId, googleFormUrl });
  return NextResponse.json({ integration });
}
