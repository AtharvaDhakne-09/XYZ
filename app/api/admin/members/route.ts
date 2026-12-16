import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { authenticateAdmin } from '@/lib/auth';
import { getMembers, addMember } from '@/lib/store/members';

// GET /api/admin/members — list all members
export async function GET(request: NextRequest) {
  try {
    // Authenticate
    const isAuth = await authenticateAdmin(request);
    if (!isAuth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const members = getMembers();
    return NextResponse.json(members);
  } catch (error) {
    console.error('Error fetching members:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/admin/members — create a new member
export async function POST(request: NextRequest) {
  try {
    // Authenticate
    const isAuth = await authenticateAdmin(request);
    if (!isAuth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, role, group, photo } = body as {
      name: string;
      role: string;
      group: 'board' | 'heads';
      photo?: string; // base64 data URL (optional for now)
    };

    if (!name || !role || !group) {
      return NextResponse.json(
        { error: 'Name, role, and group are required' },
        { status: 400 }
      );
    }

    // Validate group
    if (group !== 'board' && group !== 'heads') {
      return NextResponse.json(
        { error: "Group must be either 'board' or 'heads'" },
        { status: 400 }
      );
    }

    // If photo not provided, generate a placeholder or use default (but we'll require it for now)
    // For simplicity, we'll accept the photo as base64 string
    const newMember = addMember({ name, role, group, photo: photo || '' });

    return NextResponse.json(newMember, { status: 201 });
  } catch (error) {
    console.error('Error creating member:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}