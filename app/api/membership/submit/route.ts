import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  getPublishedForm,
  getIntegration,
  validateAnswers,
  addApplication,
} from '@/lib/store/membership';

// Simple in-memory rate limit: max 5 submissions per IP per 10 minutes.
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (list.length >= MAX_PER_WINDOW) {
    hits.set(ip, list);
    return true;
  }
  list.push(now);
  hits.set(ip, list);
  return false;
}

// POST /api/membership/submit — public application submission.
// Stores locally; when a Google Form URL is configured the public /join page
// embeds that Google Form as the submission destination instead (see /join).
export async function POST(request: NextRequest) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown';
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: 'Too many submissions. Please wait a few minutes and try again.' },
      { status: 429 }
    );
  }

  const form = getPublishedForm();
  if (!form.open) {
    return NextResponse.json({ error: 'Applications are currently closed.' }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const answers = (body?.answers || {}) as Record<string, unknown>;

  const errors = validateAnswers(form, answers);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ error: 'Please fix the highlighted fields.', errors }, { status: 400 });
  }

  // Keep only answers for enabled questions, coerced to strings/arrays.
  const clean: Record<string, string | string[]> = {};
  for (const q of form.questions) {
    if (!q.enabled) continue;
    const raw = answers[q.id];
    if (Array.isArray(raw)) clean[q.id] = raw.map(String).slice(0, 50);
    else if (raw !== undefined && raw !== null) clean[q.id] = String(raw).slice(0, 5000);
  }

  const app = addApplication(clean);
  const integration = getIntegration();
  return NextResponse.json(
    {
      ok: true,
      id: app.id,
      confirmationMessage: form.confirmationMessage,
      submissionMode: integration.googleFormUrl ? 'google-form-linked' : 'website-form',
    },
    { status: 201 }
  );
}
