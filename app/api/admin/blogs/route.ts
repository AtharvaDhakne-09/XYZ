import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { authenticateAdmin } from '@/lib/auth';
import { getBlogs, addBlog } from '@/lib/store/members';

// GET /api/admin/blogs — list all blog posts
export async function GET(request: NextRequest) {
  try {
    const isAuth = await authenticateAdmin(request);
    if (!isAuth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const blogs = getBlogs();
    return NextResponse.json(blogs);
  } catch (error) {
    console.error('Error fetching blogs:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/admin/blogs — create a new blog post
export async function POST(request: NextRequest) {
  try {
    const isAuth = await authenticateAdmin(request);
    if (!isAuth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await request.json();
    const { tag, date, title, excerpt, body } = payload as {
      tag: string;
      date: string;
      title: string;
      excerpt: string;
      body?: string;
    };

    if (!tag || !title || !excerpt) {
      return NextResponse.json(
        { error: 'Tag, title, and excerpt are required' },
        { status: 400 }
      );
    }

    const newBlog = addBlog({ tag, date, title, excerpt, body });

    return NextResponse.json(newBlog, { status: 201 });
  } catch (error) {
    console.error('Error creating blog:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}