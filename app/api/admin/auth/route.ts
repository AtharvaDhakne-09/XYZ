import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  createSessionToken,
  createSessionCookie,
  clearSessionCookie,
  getSessionToken,
  verifySessionToken,
  authenticateAdmin,
  getAdminCredentials,
} from '@/lib/auth';

// POST /api/admin/auth — login
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = body as { username: string; password: string };

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username and password are required' },
        { status: 400 }
      );
    }

    const { username: adminUsername, password: adminPassword } = getAdminCredentials();

    if (username !== adminUsername || password !== adminPassword) {
      return NextResponse.json(
        { error: 'Invalid username or password' },
        { status: 401 }
      );
    }

    const token = createSessionToken(username);

    const response = NextResponse.json({ ok: true, username });
    createSessionCookie(response, token);
    return response;
  } catch (error) {
    console.error('Auth error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET /api/admin/auth — check current session
export async function GET(request: NextRequest) {
  try {
    const isAuthenticated = await authenticateAdmin(request);

    if (isAuthenticated) {
      const username = verifySessionToken(getSessionToken(request));
      return NextResponse.json({ authenticated: true, username });
    }

    return NextResponse.json({ authenticated: false, username: null });
  } catch (error) {
    console.error('Session check error:', error);
    return NextResponse.json({ authenticated: false, username: null }, { status: 500 });
  }
}

// DELETE /api/admin/auth — logout
export async function DELETE() {
  try {
    const response = NextResponse.json({ ok: true });
    clearSessionCookie(response);
    return response;
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
