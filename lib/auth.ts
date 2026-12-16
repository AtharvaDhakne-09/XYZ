import crypto from 'crypto';
import type { NextResponse } from 'next/server';

// Admin credentials from environment variables
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'atomadmin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'atomadmin@2026';
const ADMIN_SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || 'change-this-secret-key-in-production';
export const COOKIE_NAME = 'atom_admin_session';
export const SESSION_MAX_AGE = 7 * 24 * 60 * 60; // 7 days in seconds

/**
 * Create a signed session token
 */
export function createSessionToken(username: string): string {
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    username,
    exp: now + SESSION_MAX_AGE,
    iat: now,
  };

  const payloadStr = Buffer.from(JSON.stringify(payload)).toString('base64');
  const signature = simpleHmac(payloadStr, ADMIN_SESSION_SECRET);
  return `${payloadStr}.${signature}`;
}

/**
 * Verify a session token and return the username if valid
 */
export function verifySessionToken(token: string | null | undefined): string | null {
  if (!token) return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [rawPayload, rawSignature] = parts;

  // Cookie values are URL-encoded when set by Next, so decode before verifying
  let payloadStr = rawPayload;
  let signature = rawSignature;
  try {
    payloadStr = decodeURIComponent(rawPayload);
    signature = decodeURIComponent(rawSignature);
  } catch {
    return null;
  }

  const expectedSignature = simpleHmac(payloadStr, ADMIN_SESSION_SECRET);

  if (signature !== expectedSignature) return null;

  try {
    const payload = JSON.parse(Buffer.from(payloadStr, 'base64').toString('utf8'));
    if (payload.exp < Math.floor(Date.now() / 1000)) {
      return null; // Token expired
    }
    return payload.username;
  } catch {
    return null;
  }
}

/**
 * Simple HMAC implementation using SHA256
 */
function simpleHmac(data: string, key: string): string {
  return crypto.createHmac('sha256', key).update(data).digest('hex');
}

/**
 * Set the session cookie on a NextResponse
 */
export function createSessionCookie(res: NextResponse, token: string): void {
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'strict',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  });
}

/**
 * Alias kept for backwards compatibility
 */
export const setSessionCookie = createSessionCookie;

/**
 * Clear the session cookie on a NextResponse
 */
export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'strict',
    path: '/',
    maxAge: 0,
  });
}

type RequestLike = {
  headers?:
    | { cookie?: string | null; get?: never }
    | { get(name: string): string | null };
} | null
  | undefined;

/**
 * Read the raw cookie header from either a NextRequest (Headers instance)
 * or a plain object like `{ headers: { cookie: "..." } }`.
 */
function readCookieHeader(req: RequestLike): string {
  const headers = req?.headers;
  if (!headers) return '';
  if (typeof headers.get === 'function') {
    return headers.get('cookie') || '';
  }
  return headers.cookie || '';
}

/**
 * Get the session token from a request's cookie header
 */
export function getSessionToken(req: RequestLike): string | null {
  const cookieHeader = readCookieHeader(req);
  const match = cookieHeader.match(new RegExp(`${COOKIE_NAME}=([^;]+)`));
  return match ? match[1] : null;
}

/**
 * Check if the request carries a valid admin session
 */
export async function authenticateAdmin(req: RequestLike): Promise<boolean> {
  const token = getSessionToken(req);
  const username = verifySessionToken(token);
  if (!username) return false;

  // Additional verification against env (in case token is valid but credentials changed)
  return username === ADMIN_USERNAME;
}

/**
 * Get the admin credentials for login verification
 */
export function getAdminCredentials(): { username: string; password: string } {
  return { username: ADMIN_USERNAME, password: ADMIN_PASSWORD };
}
