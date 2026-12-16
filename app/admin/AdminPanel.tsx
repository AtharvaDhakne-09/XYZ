"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import MembershipAdmin from "./MembershipAdmin";
import IntegrationsAdmin from "./IntegrationsAdmin";

type Tab = "members" | "blogs" | "events" | "membership" | "integrations";
type AuthState = "loading" | "out" | "in";

interface Member {
  id: string;
  name: string;
  role: string;
  group: "board" | "heads";
  photo: string;
}

interface BlogPost {
  id: string;
  tag: string;
  date: string;
  title: string;
  excerpt: string;
  body?: string;
}

interface EventItem {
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

interface MemberForm {
  name: string;
  role: string;
  group: "board" | "heads";
  photo: string;
}

interface BlogForm {
  tag: string;
  date: string;
  title: string;
  excerpt: string;
  body: string;
}

interface EventForm {
  month: string;
  day: string;
  title: string;
  location: string;
  time: string;
  category: string;
  description: string;
  highlights: string;
  registerUrl: string;
}

const EMPTY_MEMBER: MemberForm = { name: "", role: "", group: "board", photo: "" };
const EMPTY_EVENT: EventForm = {
  month: "",
  day: "",
  title: "",
  location: "",
  time: "",
  category: "",
  description: "",
  highlights: "",
  registerUrl: "",
};

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

function todayLabel(): string {
  const now = new Date();
  const month = MONTHS[now.getMonth()];
  const day = String(now.getDate()).padStart(2, "0");
  return `${month} ${day}, ${now.getFullYear()}`;
}

async function json<T = unknown>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data && data.error) || `Request failed (${res.status})`);
  }
  return data as T;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image could not be loaded"));
    img.src = src;
  });
}

async function fileToDataUrl(file: File): Promise<string> {
  const raw = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the selected file"));
    reader.readAsDataURL(file);
  });

  if (!file.type.startsWith("image/")) return raw;

  try {
    const img = await loadImage(raw);
    const maxEdge = 512;
    const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
    if (scale === 1) return raw;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return raw;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } catch {
    return raw;
  }
}

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function AdminPanel() {
  const [auth, setAuth] = useState<AuthState>("loading");
  const [username, setUsername] = useState("");
  const searchParams = useSearchParams();
const [tab, setTab] = useState<Tab>(() => {
  const t = searchParams.get("tab");
  return t === "membership" || t === "integrations" || t === "blogs" || t === "events" ? t : "members";
});

  const [members, setMembers] = useState<Member[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);

  const [memberForm, setMemberForm] = useState<MemberForm>(EMPTY_MEMBER);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [showMemberForm, setShowMemberForm] = useState(false);

  const [blogForm, setBlogForm] = useState<BlogForm>({ tag: "", date: todayLabel(), title: "", excerpt: "", body: "" });
  const [editingBlogId, setEditingBlogId] = useState<string | null>(null);
  const [showBlogForm, setShowBlogForm] = useState(false);

  const [eventForm, setEventForm] = useState<EventForm>(EMPTY_EVENT);
  const [editingEventSlug, setEditingEventSlug] = useState<string | null>(null);
  const [showEventForm, setShowEventForm] = useState(false);

  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flash = useCallback((type: "error" | "success", text: string) => {
    setNotice({ type, text });
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 4500);
  }, []);

  const loadAll = useCallback(async () => {
    const [m, b, e] = await Promise.all([
      json<Member[]>("/api/admin/members"),
      json<BlogPost[]>("/api/admin/blogs"),
      json<EventItem[]>("/api/admin/events"),
    ]);
    setMembers(m);
    setBlogs(b);
    setEvents(e);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await json<{ authenticated: boolean; username: string | null }>("/api/admin/auth");
        if (cancelled) return;
        if (data.authenticated) {
          setUsername(data.username || "admin");
          setAuth("in");
          await loadAll();
        } else {
          setAuth("out");
        }
      } catch {
        if (!cancelled) setAuth("out");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadAll]);

  async function handleLogin(event: React.FormEvent) {
    event.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const data = await json<{ ok: boolean; username: string }>("/api/admin/auth", {
        method: "POST",
        body: JSON.stringify(loginForm),
      });
      setUsername(data.username);
      setAuth("in");
      setLoginForm({ username: "", password: "" });
      await loadAll();
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    try {
      await json("/api/admin/auth", { method: "DELETE" });
    } catch {
      // ignore — we clear local state anyway
    }
    setAuth("out");
    setMembers([]);
    setBlogs([]);
    setEvents([]);
    setNotice(null);
  }

  async function handlePhotoChange(file: File | undefined) {
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      setMemberForm((prev) => ({ ...prev, photo: dataUrl }));
    } catch (err) {
      flash("error", err instanceof Error ? err.message : "Could not read that image");
    }
  }

  function resetMemberForm() {
    setMemberForm(EMPTY_MEMBER);
    setEditingMemberId(null);
    setShowMemberForm(false);
  }

  function editMember(member: Member) {
    setEditingMemberId(member.id);
    setMemberForm({ name: member.name, role: member.role, group: member.group, photo: member.photo });
    setShowMemberForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveMember(event: React.FormEvent) {
    event.preventDefault();
    if (!memberForm.name.trim() || !memberForm.role.trim()) {
      flash("error", "Name and role are required");
      return;
    }
    setBusy(true);
    try {
      if (editingMemberId) {
        await json(`/api/admin/members/${editingMemberId}`, {
          method: "PUT",
          body: JSON.stringify(memberForm),
        });
        flash("success", "Member updated — the change is live on the site");
      } else {
        await json("/api/admin/members", { method: "POST", body: JSON.stringify(memberForm) });
        flash("success", "Member added — the change is live on the site");
      }
      await loadAll();
      resetMemberForm();
    } catch (err) {
      flash("error", err instanceof Error ? err.message : "Could not save member");
    } finally {
      setBusy(false);
    }
  }

  async function deleteMember(member: Member) {
    if (!window.confirm(`Remove ${member.name} from the site?`)) return;
    setBusy(true);
    try {
      await json(`/api/admin/members/${member.id}`, { method: "DELETE" });
      await loadAll();
      if (editingMemberId === member.id) resetMemberForm();
      flash("success", "Member removed");
    } catch (err) {
      flash("error", err instanceof Error ? err.message : "Could not remove member");
    } finally {
      setBusy(false);
    }
  }

  function resetBlogForm() {
    setBlogForm({ tag: "", date: todayLabel(), title: "", excerpt: "", body: "" });
    setEditingBlogId(null);
    setShowBlogForm(false);
  }

  function editBlog(blog: BlogPost) {
    setEditingBlogId(blog.id);
    setBlogForm({
      tag: blog.tag,
      date: blog.date,
      title: blog.title,
      excerpt: blog.excerpt,
      body: blog.body || "",
    });
    setShowBlogForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveBlog(event: React.FormEvent) {
    event.preventDefault();
    if (!blogForm.tag.trim() || !blogForm.title.trim() || !blogForm.excerpt.trim()) {
      flash("error", "Tag, title and excerpt are required");
      return;
    }
    setBusy(true);
    try {
      if (editingBlogId) {
        await json(`/api/admin/blogs/${editingBlogId}`, { method: "PUT", body: JSON.stringify(blogForm) });
        flash("success", "Blog post updated — the change is live on the site");
      } else {
        await json("/api/admin/blogs", { method: "POST", body: JSON.stringify(blogForm) });
        flash("success", "Blog post published — the change is live on the site");
      }
      await loadAll();
      resetBlogForm();
    } catch (err) {
      flash("error", err instanceof Error ? err.message : "Could not save post");
    } finally {
      setBusy(false);
    }
  }

  async function deleteBlog(blog: BlogPost) {
    if (!window.confirm(`Delete "${blog.title}"?`)) return;
    setBusy(true);
    try {
      await json(`/api/admin/blogs/${blog.id}`, { method: "DELETE" });
      await loadAll();
      if (editingBlogId === blog.id) resetBlogForm();
      flash("success", "Blog post deleted");
    } catch (err) {
      flash("error", err instanceof Error ? err.message : "Could not delete post");
    } finally {
      setBusy(false);
    }
  }

  function resetEventForm() {
    setEventForm(EMPTY_EVENT);
    setEditingEventSlug(null);
    setShowEventForm(false);
  }

  function editEvent(item: EventItem) {
    setEditingEventSlug(item.slug);
    setEventForm({
      month: item.month,
      day: item.day,
      title: item.title,
      location: item.location,
      time: item.time,
      category: item.category,
      description: item.description,
      highlights: (item.highlights || []).join("\n"),
      registerUrl: item.registerUrl || "",
    });
    setShowEventForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveEvent(event: React.FormEvent) {
    event.preventDefault();
    const highlights = eventForm.highlights
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    if (
      !eventForm.month.trim() ||
      !eventForm.day.trim() ||
      !eventForm.title.trim() ||
      !eventForm.location.trim() ||
      !eventForm.time.trim() ||
      !eventForm.category.trim() ||
      !eventForm.description.trim()
    ) {
      flash("error", "Please fill in every field except highlights / register link");
      return;
    }

    setBusy(true);
    try {
      const payload = { ...eventForm, highlights, registerUrl: eventForm.registerUrl.trim() };
      if (editingEventSlug) {
        await json(`/api/admin/events/${editingEventSlug}`, { method: "PUT", body: JSON.stringify(payload) });
        flash("success", "Event updated — the change is live on the site");
      } else {
        await json("/api/admin/events", { method: "POST", body: JSON.stringify(payload) });
        flash("success", "Event added — the change is live on the site");
      }
      await loadAll();
      resetEventForm();
    } catch (err) {
      flash("error", err instanceof Error ? err.message : "Could not save event");
    } finally {
      setBusy(false);
    }
  }

  async function deleteEvent(item: EventItem) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    setBusy(true);
    try {
      await json(`/api/admin/events/${item.slug}`, { method: "DELETE" });
      await loadAll();
      if (editingEventSlug === item.slug) resetEventForm();
      flash("success", "Event deleted");
    } catch (err) {
      flash("error", err instanceof Error ? err.message : "Could not delete event");
    } finally {
      setBusy(false);
    }
  }

  if (auth === "loading") {
    return (
      <div className="adm">
        <div className="adm-loading">checking session…</div>
      </div>
    );
  }

  if (auth === "out") {
    return (
      <div className="adm">
        <div className="adm-login-wrap">
          <form className="adm-login" onSubmit={handleLogin}>
            <div className="adm-login-brand">
              <strong>ATOM</strong>
              <span>ADMIN PANEL</span>
            </div>
            <p className="hint">
              Restricted area. Sign in with the admin username and password to manage members,
              blogs and events.
            </p>
            {loginError && <div className="adm-alert error">{loginError}</div>}
            <div className="adm-field">
              <label className="adm-label" htmlFor="adm-username">
                Username
              </label>
              <input
                id="adm-username"
                className="adm-input"
                type="text"
                autoComplete="username"
                value={loginForm.username}
                onChange={(e) => setLoginForm((prev) => ({ ...prev, username: e.target.value }))}
                required
              />
            </div>
            <div className="adm-field">
              <label className="adm-label" htmlFor="adm-password">
                Password
              </label>
              <input
                id="adm-password"
                className="adm-input"
                type="password"
                autoComplete="current-password"
                value={loginForm.password}
                onChange={(e) => setLoginForm((prev) => ({ ...prev, password: e.target.value }))}
                required
              />
            </div>
            <button className="adm-btn adm-btn-primary" type="submit" disabled={loggingIn} style={{ width: "100%" }}>
              {loggingIn ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "members", label: `Members (${members.length})` },
    { id: "blogs", label: `Blogs (${blogs.length})` },
    { id: "events", label: `Events (${events.length})` },
    { id: "membership", label: "Membership" },
    { id: "integrations", label: "Integrations" },
  ];

  return (
    <div className="adm">
      <header className="adm-header">
        <div className="adm-brand">
          <strong>ATOM</strong>
          <span>ADMIN</span>
        </div>
        <nav className="adm-tabs">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`adm-tab${tab === item.id ? " active" : ""}`}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="adm-user">
          <span>
            signed in as <strong>{username}</strong>
          </span>
          <Link className="adm-btn adm-btn-ghost adm-btn-sm" href="/">
            View site
          </Link>
          <button className="adm-btn adm-btn-danger adm-btn-sm" type="button" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>

      <main className="adm-main">
        {notice && <div className={`adm-alert ${notice.type}`}>{notice.text}</div>}

        {tab === "members" && (
          <>
            <div className="adm-section-head">
              <div>
                <h1>members</h1>
                <p>
                  Add, edit or remove team members. Every change appears on the public team
                  section right away.
                </p>
              </div>
              <button
                className="adm-btn adm-btn-primary"
                type="button"
                onClick={() => {
                  resetMemberForm();
                  setShowMemberForm((prev) => !prev);
                }}
              >
                {showMemberForm ? "Close form" : "+ Add member"}
              </button>
            </div>

            {showMemberForm && (
              <form className="adm-form" onSubmit={saveMember}>
                <h3>{editingMemberId ? "Edit member" : "New member"}</h3>
                <div className="adm-field-row">
                  <div className="adm-field">
                    <label className="adm-label">Name</label>
                    <input
                      className="adm-input"
                      value={memberForm.name}
                      onChange={(e) => setMemberForm((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="Full name"
                    />
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Role</label>
                    <input
                      className="adm-input"
                      value={memberForm.role}
                      onChange={(e) => setMemberForm((prev) => ({ ...prev, role: e.target.value }))}
                      placeholder="e.g. Projects Head"
                    />
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Group</label>
                    <select
                      className="adm-select"
                      value={memberForm.group}
                      onChange={(e) =>
                        setMemberForm((prev) => ({ ...prev, group: e.target.value as "board" | "heads" }))
                      }
                    >
                      <option value="board">Board members</option>
                      <option value="heads">Heads</option>
                    </select>
                  </div>
                </div>
                <div className="adm-field">
                  <label className="adm-label">Photo</label>
                  <div className="adm-file-row">
                    <div className="adm-photo-preview">
                      {memberForm.photo ? <img src={memberForm.photo} alt="Preview" /> : "no photo"}
                    </div>
                    <input
                      className="adm-input"
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePhotoChange(e.target.files?.[0])}
                    />
                  </div>
                </div>
                <div className="adm-form-actions">
                  <button className="adm-btn adm-btn-primary" type="submit" disabled={busy}>
                    {busy ? "Saving…" : editingMemberId ? "Save changes" : "Add member"}
                  </button>
                  <button className="adm-btn adm-btn-ghost" type="button" onClick={resetMemberForm} disabled={busy}>
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {members.length === 0 ? (
              <div className="adm-empty">No members yet. Add the first one.</div>
            ) : (
              <div className="adm-grid">
                {members.map((member) => (
                  <article className="adm-card" key={member.id}>
                    <div className="adm-card-top">
                      <div className="adm-avatar">
                        {member.photo ? <img src={member.photo} alt={member.name} /> : initialsOf(member.name)}
                      </div>
                      <div>
                        <h4>{member.name}</h4>
                        <div className="adm-sub">{member.role}</div>
                      </div>
                    </div>
                    <span className="adm-badge">{member.group === "board" ? "Board member" : "Head"}</span>
                    <div className="adm-card-actions">
                      <button
                        className="adm-btn adm-btn-ghost adm-btn-sm"
                        type="button"
                        onClick={() => editMember(member)}
                        disabled={busy}
                      >
                        Edit
                      </button>
                      <button
                        className="adm-btn adm-btn-danger adm-btn-sm"
                        type="button"
                        onClick={() => deleteMember(member)}
                        disabled={busy}
                      >
                        Remove
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        {tab === "blogs" && (
          <>
            <div className="adm-section-head">
              <div>
                <h1>blog</h1>
                <p>Publish, edit or delete posts. Updates show in the public blog section.</p>
              </div>
              <button
                className="adm-btn adm-btn-primary"
                type="button"
                onClick={() => {
                  resetBlogForm();
                  setShowBlogForm((prev) => !prev);
                }}
              >
                {showBlogForm ? "Close form" : "+ New post"}
              </button>
            </div>

            {showBlogForm && (
              <form className="adm-form" onSubmit={saveBlog}>
                <h3>{editingBlogId ? "Edit post" : "New post"}</h3>
                <div className="adm-field-row">
                  <div className="adm-field">
                    <label className="adm-label">Tag</label>
                    <input
                      className="adm-input"
                      value={blogForm.tag}
                      onChange={(e) => setBlogForm((prev) => ({ ...prev, tag: e.target.value }))}
                      placeholder="ROBOTICS"
                    />
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Date</label>
                    <input
                      className="adm-input"
                      value={blogForm.date}
                      onChange={(e) => setBlogForm((prev) => ({ ...prev, date: e.target.value }))}
                      placeholder="SEP 12, 2026"
                    />
                  </div>
                </div>
                <div className="adm-field">
                  <label className="adm-label">Title</label>
                  <input
                    className="adm-input"
                    value={blogForm.title}
                    onChange={(e) => setBlogForm((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder="Post title"
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Excerpt</label>
                  <textarea
                    className="adm-textarea"
                    value={blogForm.excerpt}
                    onChange={(e) => setBlogForm((prev) => ({ ...prev, excerpt: e.target.value }))}
                    placeholder="Short summary shown on the home page"
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Full body (optional)</label>
                  <textarea
                    className="adm-textarea"
                    value={blogForm.body}
                    onChange={(e) => setBlogForm((prev) => ({ ...prev, body: e.target.value }))}
                    placeholder="Full article content"
                  />
                </div>
                <div className="adm-form-actions">
                  <button className="adm-btn adm-btn-primary" type="submit" disabled={busy}>
                    {busy ? "Saving…" : editingBlogId ? "Save changes" : "Publish post"}
                  </button>
                  <button className="adm-btn adm-btn-ghost" type="button" onClick={resetBlogForm} disabled={busy}>
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {blogs.length === 0 ? (
              <div className="adm-empty">No posts yet. Write the first one.</div>
            ) : (
              <div className="adm-grid">
                {blogs.map((blog) => (
                  <article className="adm-card" key={blog.id}>
                    <span className="adm-badge">{blog.tag}</span>
                    <h4>{blog.title}</h4>
                    <div className="adm-sub">{blog.date}</div>
                    <p className="adm-card-body">{blog.excerpt}</p>
                    <div className="adm-card-actions">
                      <button
                        className="adm-btn adm-btn-ghost adm-btn-sm"
                        type="button"
                        onClick={() => editBlog(blog)}
                        disabled={busy}
                      >
                        Edit
                      </button>
                      <button
                        className="adm-btn adm-btn-danger adm-btn-sm"
                        type="button"
                        onClick={() => deleteBlog(blog)}
                        disabled={busy}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        {tab === "events" && (
          <>
            <div className="adm-section-head">
              <div>
                <h1>upcoming events</h1>
                <p>Add, edit or remove events. Updates show in the public events list.</p>
              </div>
              <button
                className="adm-btn adm-btn-primary"
                type="button"
                onClick={() => {
                  resetEventForm();
                  setShowEventForm((prev) => !prev);
                }}
              >
                {showEventForm ? "Close form" : "+ Add event"}
              </button>
            </div>

            {showEventForm && (
              <form className="adm-form" onSubmit={saveEvent}>
                <h3>{editingEventSlug ? "Edit event" : "New event"}</h3>
                <div className="adm-field-row">
                  <div className="adm-field">
                    <label className="adm-label">Month</label>
                    <select
                      className="adm-select"
                      value={eventForm.month}
                      onChange={(e) => setEventForm((prev) => ({ ...prev, month: e.target.value }))}
                    >
                      <option value="">Select month</option>
                      {MONTHS.map((month) => (
                        <option key={month} value={month}>
                          {month}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Day</label>
                    <input
                      className="adm-input"
                      value={eventForm.day}
                      onChange={(e) => setEventForm((prev) => ({ ...prev, day: e.target.value }))}
                      placeholder="04"
                      maxLength={2}
                    />
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Time</label>
                    <input
                      className="adm-input"
                      value={eventForm.time}
                      onChange={(e) => setEventForm((prev) => ({ ...prev, time: e.target.value }))}
                      placeholder="10:00 AM / All Day"
                    />
                  </div>
                </div>
                <div className="adm-field">
                  <label className="adm-label">Title</label>
                  <input
                    className="adm-input"
                    value={eventForm.title}
                    onChange={(e) => setEventForm((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder="Event title"
                  />
                </div>
                <div className="adm-field-row">
                  <div className="adm-field">
                    <label className="adm-label">Location</label>
                    <input
                      className="adm-input"
                      value={eventForm.location}
                      onChange={(e) => setEventForm((prev) => ({ ...prev, location: e.target.value }))}
                      placeholder="Auditorium"
                    />
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Category</label>
                    <input
                      className="adm-input"
                      value={eventForm.category}
                      onChange={(e) => setEventForm((prev) => ({ ...prev, category: e.target.value }))}
                      placeholder="24h Hackathon"
                    />
                  </div>
                </div>
                <div className="adm-field">
                  <label className="adm-label">Description</label>
                  <textarea
                    className="adm-textarea"
                    value={eventForm.description}
                    onChange={(e) => setEventForm((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder="What is this event about?"
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Highlights (one per line)</label>
                  <textarea
                    className="adm-textarea"
                    value={eventForm.highlights}
                    onChange={(e) => setEventForm((prev) => ({ ...prev, highlights: e.target.value }))}
                    placeholder={"Live demos\nPrizes & swag\nOpen to all batches"}
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Registration link</label>
                  <input
                    className="adm-input"
                    value={eventForm.registerUrl}
                    onChange={(e) => setEventForm((prev) => ({ ...prev, registerUrl: e.target.value }))}
                    placeholder="https://forms.gle/..."
                  />
                </div>
                <div className="adm-form-actions">
                  <button className="adm-btn adm-btn-primary" type="submit" disabled={busy}>
                    {busy ? "Saving…" : editingEventSlug ? "Save changes" : "Add event"}
                  </button>
                  <button className="adm-btn adm-btn-ghost" type="button" onClick={resetEventForm} disabled={busy}>
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {events.length === 0 ? (
              <div className="adm-empty">No upcoming events yet. Add the first one.</div>
            ) : (
              <div className="adm-grid">
                {events.map((item) => (
                  <article className="adm-card" key={item.slug}>
                    <div className="adm-card-top">
                      <div className="adm-avatar" style={{ borderRadius: "10px", color: "#fff" }}>
                        <span style={{ fontSize: "11px", fontWeight: 900, textAlign: "center", lineHeight: 1.2 }}>
                          {item.month}
                          <br />
                          {item.day}
                        </span>
                      </div>
                      <div>
                        <h4>{item.title}</h4>
                        <div className="adm-sub">
                          {item.location} · {item.time}
                        </div>
                      </div>
                    </div>
                    <span className="adm-badge">{item.category}</span>
                    <p className="adm-card-body">{item.description}</p>
                    <div className="adm-card-actions">
                      <button
                        className="adm-btn adm-btn-ghost adm-btn-sm"
                        type="button"
                        onClick={() => editEvent(item)}
                        disabled={busy}
                      >
                        Edit
                      </button>
                      <button
                        className="adm-btn adm-btn-danger adm-btn-sm"
                        type="button"
                        onClick={() => deleteEvent(item)}
                        disabled={busy}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        {tab === "membership" && <MembershipAdmin />}
        {tab === "integrations" && <IntegrationsAdmin />}
      </main>
    </div>
  );
}
