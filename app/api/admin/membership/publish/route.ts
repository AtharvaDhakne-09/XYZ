import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { authenticateAdmin } from '@/lib/auth';
import { publishDraft } from '@/lib/store/membership';

// POST /api/admin/membership/publish — make the draft the live form
export async function POST(request: NextRequest) {
  if (!(await authenticateAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const published = publishDraft();
  return NextResponse.json({ published });
}
