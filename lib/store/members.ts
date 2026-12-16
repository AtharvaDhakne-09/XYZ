import fs from 'fs';
import path from 'path';

// Type definitions
export interface Member {
  id: string;
  name: string;
  role: string;
  group: 'board' | 'heads';
  photo: string; // base64 data URL
}

export interface BlogPost {
  id: string;
  tag: string;
  date: string;
  title: string;
  excerpt: string;
  body?: string;
}

export interface Event {
  slug: string;
  month: string;
  day: string;
  title: string;
  location: string;
  time: string;
  category: string;
  description: string;
  highlights: string[];
  registerUrl: string;
}

// Storage file path (outside of version control for persistence)
const STORE_DIR = path.join(process.cwd(), 'data');
const MEMBERS_STORE_PATH = path.join(STORE_DIR, 'members.json');
const BLOGS_STORE_PATH = path.join(STORE_DIR, 'blogs.json');
const EVENTS_STORE_PATH = path.join(STORE_DIR, 'events.json');

// Ensure data directory exists
if (!fs.existsSync(STORE_DIR)) {
  fs.mkdirSync(STORE_DIR, { recursive: true });
}

// Default data (committed as JSON files for initial setup)
const DEFAULT_MEMBERS_PATH = path.join(process.cwd(), 'lib', 'store', 'members.json');
const DEFAULT_BLOGS_PATH = path.join(process.cwd(), 'lib', 'store', 'blogs.json');
const DEFAULT_EVENTS_PATH = path.join(process.cwd(), 'lib', 'store', 'events.json');

/**
 * Helper to read data from store file or fallback to defaults
 */
function readStore<T>(storePath: string, defaultPath: string): T[] {
  if (fs.existsSync(storePath)) {
    try {
      const data = fs.readFileSync(storePath, 'utf8');
      return JSON.parse(data);
    } catch {
      console.warn(`Failed to read ${storePath}, falling back to default`);
    }
  }
  // Fall back to committed default data
  const defaultData = fs.readFileSync(defaultPath, 'utf8');
  return JSON.parse(defaultData);
}

/**
 * Helper to write data to store file
 */
function writeStore<T>(storePath: string, data: T[]): void {
  fs.writeFileSync(storePath, JSON.stringify(data, null, 2));
}

/**
 * Drop undefined fields so partial updates never wipe existing values
 */
function definedOnly<T extends object>(updates: T): Partial<T> {
  const out: Partial<T> = {};
  (Object.keys(updates) as (keyof T)[]).forEach((key) => {
    if (updates[key] !== undefined) {
      out[key] = updates[key];
    }
  });
  return out;
}

/**
 * Members Store
 */
export function getMembers(): Member[] {
  return readStore<Member>(MEMBERS_STORE_PATH, DEFAULT_MEMBERS_PATH);
}

export function getMemberById(id: string): Member | undefined {
  return getMembers().find(m => m.id === id);
}

export function addMember(member: Omit<Member, 'id'>): Member {
  const members = getMembers();
  const newMember = { ...member, id: Date.now().toString() + Math.random().toString(36).substr(2, 9) };
  members.push(newMember);
  writeStore(MEMBERS_STORE_PATH, members);
  return newMember;
}

export function updateMember(id: string, updates: Partial<Member>): Member | null {
  const members = getMembers();
  const index = members.findIndex(m => m.id === id);
  if (index === -1) return null;
  members[index] = { ...members[index], ...definedOnly(updates) };
  writeStore(MEMBERS_STORE_PATH, members);
  return members[index];
}

export function deleteMember(id: string): boolean {
  const members = getMembers();
  const filtered = members.filter(m => m.id !== id);
  if (filtered.length === members.length) return false;
  writeStore(MEMBERS_STORE_PATH, filtered);
  return true;
}

/**
 * Blogs Store
 */
export function getBlogs(): BlogPost[] {
  return readStore<BlogPost>(BLOGS_STORE_PATH, DEFAULT_BLOGS_PATH);
}

export function getBlogById(id: string): BlogPost | undefined {
  return getBlogs().find(b => b.id === id);
}

export function addBlog(blog: Omit<BlogPost, 'id'>): BlogPost {
  const blogs = getBlogs();
  const newBlog = { ...blog, id: Date.now().toString() + Math.random().toString(36).substr(2, 9) };
  blogs.push(newBlog);
  writeStore(BLOGS_STORE_PATH, blogs);
  return newBlog;
}

export function updateBlog(id: string, updates: Partial<BlogPost>): BlogPost | null {
  const blogs = getBlogs();
  const index = blogs.findIndex(b => b.id === id);
  if (index === -1) return null;
  blogs[index] = { ...blogs[index], ...definedOnly(updates) };
  writeStore(BLOGS_STORE_PATH, blogs);
  return blogs[index];
}

export function deleteBlog(id: string): boolean {
  const blogs = getBlogs();
  const filtered = blogs.filter(b => b.id !== id);
  if (filtered.length === blogs.length) return false;
  writeStore(BLOGS_STORE_PATH, filtered);
  return true;
}

/**
 * Events Store
 */
export function getEvents(): Event[] {
  return readStore<Event>(EVENTS_STORE_PATH, DEFAULT_EVENTS_PATH);
}

export function getEventById(slug: string): Event | undefined {
  return getEvents().find(e => e.slug === slug);
}

export function addEvent(event: Omit<Event, 'slug'>): Event {
  const events = getEvents();
  const newEvent = { ...event, slug: generateSlug(event.title) };
  events.push(newEvent);
  writeStore(EVENTS_STORE_PATH, events);
  return newEvent;
}

export function updateEvent(slug: string, updates: Partial<Event>): Event | null {
  const events = getEvents();
  const index = events.findIndex(e => e.slug === slug);
  if (index === -1) return null;
  events[index] = { ...events[index], ...definedOnly(updates) };
  writeStore(EVENTS_STORE_PATH, events);
  return events[index];
}

export function deleteEvent(slug: string): boolean {
  const events = getEvents();
  const filtered = events.filter(e => e.slug !== slug);
  if (filtered.length === events.length) return false;
  writeStore(EVENTS_STORE_PATH, filtered);
  return true;
}

/**
 * Helper to generate a URL slug from a title
 */
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}