import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { authenticateAdmin } from '@/lib/auth';
import { getApplications, getPublishedForm } from '@/lib/store/membership';

// GET /api/admin/membership/applications — admin-only list of submissions
export async function GET(request: NextRequest) {
  if (!(await authenticateAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json({
    questions: getPublishedForm().questions,
    applications: getApplications(),
  });
}
