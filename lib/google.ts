import fs from 'fs';
import path from 'path';
import type { MembershipForm, MembershipQuestion } from './store/membership';

// ---------------------------------------------------------------------------
// Server-side Google Forms integration.
// Secrets come ONLY from env vars (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET).
// The OAuth refresh token obtained during "Connect Google Account" is stored
// server-side in data/google-token.json (gitignored) — never sent to clients.
// ---------------------------------------------------------------------------

export const GOOGLE_SCOPES = [
  'https://www.googleapis.com/auth/forms.body',
  'https://www.googleapis.com/auth/forms.responses.readonly',
];

const TOKEN_PATH = path.join(process.cwd(), 'data', 'google-token.json');
const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const FORMS_API = 'https://forms.googleapis.com/v1/forms';

export interface GoogleEnv {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export function getGoogleEnv(): GoogleEnv {
  return {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    redirectUri:
      process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/api/integrations/google/callback',
  };
}

export function isGoogleOAuthConfigured(): boolean {
  const { clientId, clientSecret } = getGoogleEnv();
  return Boolean(clientId && clientSecret);
}

interface StoredToken {
  refreshToken: string;
  updatedAt: string;
}

function readStoredToken(): StoredToken | null {
  try {
    if (fs.existsSync(TOKEN_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8')) as StoredToken;
      if (parsed?.refreshToken) return parsed;
    }
  } catch {
    // ignore corrupt token file
  }
  return null;
}

export function getRefreshToken(): string | null {
  const stored = readStoredToken();
  if (stored) return stored.refreshToken;
  return process.env.GOOGLE_REFRESH_TOKEN || null;
}

export function isGoogleConnected(): boolean {
  return Boolean(getRefreshToken());
}

export function saveRefreshToken(refreshToken: string): void {
  const dir = path.dirname(TOKEN_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    TOKEN_PATH,
    JSON.stringify({ refreshToken, updatedAt: new Date().toISOString() } satisfies StoredToken, null, 2)
  );
}

export function clearRefreshToken(): void {
  try {
    if (fs.existsSync(TOKEN_PATH)) fs.unlinkSync(TOKEN_PATH);
  } catch {
    // already gone
  }
}

export function buildAuthUrl(state: string): string {
  const { clientId, redirectUri } = getGoogleEnv();
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: GOOGLE_SCOPES.join(' '),
    access_type: 'offline',
    prompt: 'consent',
    state,
    include_granted_scopes: 'true',
  });
  return `${AUTH_URL}?${params.toString()}`;
}

async function exchangeCodeForTokens(code: string): Promise<{ refreshToken?: string; error?: string }> {
  const { clientId, clientSecret, redirectUri } = getGoogleEnv();
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { error: data?.error_description || data?.error || `Token exchange failed (${res.status})` };
  return { refreshToken: data.refresh_token };
}

export async function handleOAuthCallback(code: string) {
  return exchangeCodeForTokens(code);
}

async function getAccessToken(): Promise<string> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) throw new Error('Google account not connected.');
  const { clientId, clientSecret } = getGoogleEnv();
  if (!clientId || !clientSecret) {
    throw new Error('Google OAuth is not configured (missing GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET).');
  }
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    throw new Error(data?.error_description || data?.error || `Failed to refresh Google access token (${res.status})`);
  }
  return data.access_token as string;
}

// --- Forms API synchronization ---------------------------------------------

function questionToFormItem(q: MembershipQuestion) {
  const base = { required: q.required };
  let question: Record<string, unknown>;
  switch (q.type) {
    case 'long':
      question = { ...base, textQuestion: { paragraph: true } };
      break;
    case 'multiple_choice':
      question = { ...base, choiceQuestion: { type: 'RADIO', options: q.options.map((option) => ({ value: option })), shuffle: false } };
      break;
    case 'checkboxes':
      question = { ...base, choiceQuestion: { type: 'CHECKBOX', options: q.options.map((option) => ({ value: option })), shuffle: false } };
      break;
    case 'dropdown':
      question = { ...base, choiceQuestion: { type: 'DROP_DOWN', options: q.options.map((option) => ({ value: option })), shuffle: false } };
      break;
    case 'date':
      question = { ...base, dateQuestion: { includeTime: false, includeYear: true } };
      break;
    case 'email':
    case 'phone':
    case 'short':
    default:
      question = { ...base, textQuestion: { paragraph: false } };
      break;
  }
  return {
    title: q.label,
    description: q.description || undefined,
    questionItem: { question },
  };
}

interface GoogleFormItem {
  itemId?: string;
}

/**
 * Synchronize the published form's enabled questions into the connected
 * Google Form. Existing items are deleted (bottom-up) and recreated so the
 * Google Form always mirrors the published website form exactly.
 * Returns the number of questions synced.
 */
export async function syncFormToGoogle(form: MembershipForm, formId: string): Promise<number> {
  const accessToken = await getAccessToken();
  const headers = {
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
  };

  const getRes = await fetch(`${FORMS_API}/${encodeURIComponent(formId)}`, { headers });
  const formData = await getRes.json().catch(() => ({}));
  if (!getRes.ok) {
    throw new Error(formData?.error?.message || `Could not load Google Form (${getRes.status}). Check the Form ID and that the connected account owns it.`);
  }

  const existingItems: GoogleFormItem[] = Array.isArray(formData.items) ? formData.items : [];
  const requests: Record<string, unknown>[] = [];

  // Delete old items from the bottom up so indices stay valid.
  for (let i = existingItems.length - 1; i >= 0; i--) {
    const itemId = existingItems[i]?.itemId;
    if (itemId) requests.push({ deleteItem: { itemId, location: { index: i } } });
  }

  const enabled = form.questions.filter((q) => q.enabled);
  enabled.forEach((q, index) => {
    requests.push({
      createItem: {
        item: questionToFormItem(q),
        location: { index },
      },
    });
  });

  if (requests.length === 0) return 0;

  const updateRes = await fetch(`${FORMS_API}/${encodeURIComponent(formId)}:batchUpdate`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ requests, writeControl: { requiredRevisionId: '1' } }),
  });
  const updateData = await updateRes.json().catch(() => ({}));
  if (!updateRes.ok) {
    throw new Error(updateData?.error?.message || `Google Forms batchUpdate failed (${updateRes.status})`);
  }
  return enabled.length;
}
