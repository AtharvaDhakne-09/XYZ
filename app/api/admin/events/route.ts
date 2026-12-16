import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { authenticateAdmin } from '@/lib/auth';
import { getEvents, addEvent } from '@/lib/store/members';

// GET /api/admin/events — list all events
export async function GET(request: NextRequest) {
  try {
    const isAuth = await authenticateAdmin(request);
    if (!isAuth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const events = getEvents();
    return NextResponse.json(events);
  } catch (error) {
    console.error('Error fetching events:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/admin/events — create a new event
export async function POST(request: NextRequest) {
  try {
    const isAuth = await authenticateAdmin(request);
    if (!isAuth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      month,
      day,
      title,
      location,
      time,
      category,
      description,
      highlights,
      registerUrl,
    } = body as {
      month: string;
      day: string;
      title: string;
      location: string;
      time: string;
      category: string;
      description: string;
      highlights: string[];
      registerUrl: string;
    };

    if (!month || !day || !title || !location || !time || !category || !description) {
      return NextResponse.json(
        { error: 'Month, day, title, location, time, category, and description are required' },
        { status: 400 }
      );
    }

    if (!Array.isArray(highlights)) {
      return NextResponse.json(
        { error: 'Highlights must be an array of strings' },
        { status: 400 }
      );
    }

    const newEvent = addEvent({
      month,
      day,
      title,
      location,
      time,
      category,
      description,
      highlights,
      registerUrl,
    });

    return NextResponse.json(newEvent, { status: 201 });
  } catch (error) {
    console.error('Error creating event:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}