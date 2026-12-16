"use client";

import React, { useCallback, useEffect, useState } from "react";

async function json<T = unknown>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data && data.error) || `Request failed (${res.status})`);
  return data as T;
}

interface GoogleStatus {
  oauthConfigured: boolean;
  connected: boolean;
  googleFormId: string;
  googleFormUrl: string;
  lastSyncAt: string | null;
  lastSyncStatus: string;
  submissionMode: string;
}

export default function IntegrationsAdmin() {
  const [status, setStatus] = useState<GoogleStatus | null>(null);
  const [formId, setFormId] = useState("");
  const [formUrl, setFormUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: "error" | "success"; text: string } | null>(() => {
    if (typeof window === "undefined") return null;
    const params = new URLSearchParams(window.location.search);
    if (params.get("connected") === "1") {
      return { type: "success", text: "Google account connected. Now add your Form ID below and click “Sync published form to Google”." };
    }
    const err = params.get("error");
    return err ? { type: "error", text: err } : null;
  });

  const load = useCallback(async () => {
    try {
      const s = await json<GoogleStatus>("/api/integrations/google/status");
      setStatus(s);
      setFormId(s.googleFormId || "");
      setFormUrl(s.googleFormUrl || "");
    } catch (e) {
      setNotice({ type: "error", text: e instanceof Error ? e.message : "Failed to load status" });
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    json<GoogleStatus>("/api/integrations/google/status")
      .then((s) => {
        if (cancelled) return;
        setStatus(s);
        setFormId(s.googleFormId || "");
        setFormUrl(s.googleFormUrl || "");
      })
      .catch((e) => {
        if (!cancelled) {
          setNotice({ type: "error", text: e instanceof Error ? e.message : "Failed to load status" });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function saveSettings() {
    setBusy(true);
    setNotice(null);
    try {
      await json("/api/integrations/google/settings", {
        method: "POST",
        body: JSON.stringify({ googleFormId: formId, googleFormUrl: formUrl }),
      });
      setNotice({ type: "success", text: "Settings saved." });
      load();
    } catch (e) {
      setNotice({ type: "error", text: e instanceof Error ? e.message : "Save failed" });
    } finally {
      setBusy(false);
    }
  }

  async function sync() {
    setBusy(true);
    setNotice(null);
    try {
      const r = await json<{ syncedQuestions: number }>("/api/integrations/google/sync", { method: "POST" });
      setNotice({ type: "success", text: `Synced ${r.syncedQuestions} question(s) to Google Forms.` });
    } catch (e) {
      setNotice({ type: "error", text: e instanceof Error ? e.message : "Sync failed" });
    } finally {
      setBusy(false);
      load();
    }
  }

  async function disconnect() {
    setBusy(true);
    try {
      await json("/api/integrations/google/disconnect", { method: "POST" });
      setNotice({ type: "success", text: "Google account disconnected." });
    } catch (e) {
      setNotice({ type: "error", text: e instanceof Error ? e.message : "Disconnect failed" });
    } finally {
      setBusy(false);
      load();
    }
  }

  const connected = status?.connected ?? false;

  return (
    <div>
      <div className="adm-section-head">
        <div>
          <h1>integrations · google forms</h1>
          <p>
            Connect the club Google account to mirror the published membership questions into a Google Form.
            Until then, applications are collected on this website and stored securely for admins.
          </p>
        </div>
      </div>

      {notice && <div className={`adm-alert ${notice.type}`}>{notice.text}</div>}

      <form className="adm-form" onSubmit={(e) => e.preventDefault()}>
        <h3>Connection status</h3>
        <p style={{ margin: "6px 0" }}>
          <span className="adm-badge">{status ? (connected ? "Connected" : "Not connected") : "Loading…"}</span>
          <span className="adm-badge" style={{ marginLeft: 6 }}>
            Submission mode: {status?.submissionMode === "google-form" ? "Google Form (embedded on /join)" : "Website form"}
          </span>
        </p>
        {!status?.oauthConfigured && (
          <div className="adm-alert error">
            Google OAuth is not configured on this server. Set <code>GOOGLE_CLIENT_ID</code> and{" "}
            <code>GOOGLE_CLIENT_SECRET</code> in the environment (see <code>GOOGLE_FORMS_SETUP.md</code>), then
            restart the server. The website form keeps working meanwhile — nothing is faked.
          </div>
        )}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}>
          {!connected ? (
            <button
              className="adm-btn adm-btn-primary"
              type="button"
              disabled={!status?.oauthConfigured || busy}
              onClick={() => {
                window.location.href = "/api/integrations/google/auth";
              }}
            >
              Connect Google Account
            </button>
          ) : (
            <button className="adm-btn adm-btn-danger" type="button" disabled={busy} onClick={disconnect}>
              Disconnect Google Account
            </button>
          )}
          <button className="adm-btn adm-btn-ghost" type="button" disabled={busy || !connected} onClick={sync}>
            {busy ? "Working…" : "Sync published form to Google"}
          </button>
          <button className="adm-btn adm-btn-ghost" type="button" disabled={busy || !connected} onClick={sync}>
            Retry synchronization
          </button>
        </div>
        <p style={{ color: "#888", fontSize: 13, marginTop: 10 }}>
          Last sync: {status?.lastSyncAt ? new Date(status.lastSyncAt).toLocaleString() : "never"}
          {status?.lastSyncStatus && (
            <>
              <br />Status: {status.lastSyncStatus}
            </>
          )}
        </p>
      </form>

      <form className="adm-form" style={{ marginTop: 18 }} onSubmit={(e) => e.preventDefault()}>
        <h3>Google Form</h3>
        <div className="adm-field">
          <label className="adm-label">Google Form ID</label>
          <input
            className="adm-input"
            value={formId}
            onChange={(e) => setFormId(e.target.value)}
            placeholder="e.g. 1FAIpQLSd… (from the form URL)"
          />
          <p style={{ color: "#999", fontSize: 13 }}>
            Create the form at forms.google.com while signed in with the club account, then copy its ID.
          </p>
        </div>
        <div className="adm-field">
          <label className="adm-label">Published Google Form URL</label>
          <input
            className="adm-input"
            value={formUrl}
            onChange={(e) => setFormUrl(e.target.value)}
            placeholder="https://docs.google.com/forms/d/e/…/viewform"
          />
          <p style={{ color: "#999", fontSize: 13 }}>
            When set, the public /join page embeds this Google Form as the submission destination so responses
            land directly in the club Google account.
          </p>
        </div>
        <div className="adm-form-actions">
          <button className="adm-btn adm-btn-primary" type="button" disabled={busy} onClick={saveSettings}>
            Save settings
          </button>
        </div>
      </form>

      <form className="adm-form" style={{ marginTop: 18 }} onSubmit={(e) => e.preventDefault()}>
        <h3>Setup checklist</h3>
        <ol style={{ color: "#444", lineHeight: 1.8, margin: "8px 0 0", paddingLeft: 20 }}>
          <li>Create a Google Cloud project and enable the <strong>Google Forms API</strong>.</li>
          <li>Create an OAuth 2.0 Web client with redirect URI <code>/api/integrations/google/callback</code> on your domain.</li>
          <li>Set <code>GOOGLE_CLIENT_ID</code> / <code>GOOGLE_CLIENT_SECRET</code> in the server environment and restart.</li>
          <li>Click <strong>Connect Google Account</strong> above and approve access with the club account.</li>
          <li>Create/select the membership Google Form, paste its ID + published URL, save.</li>
          <li>Publish questions in the Membership tab, then click <strong>Sync published form to Google</strong>.</li>
        </ol>
        <p style={{ color: "#888", fontSize: 13 }}>
          Full walkthrough: <code>GOOGLE_FORMS_SETUP.md</code> in the repository. Tokens are stored server-side only —
          never in frontend code.
        </p>
      </form>
    </div>
  );
}
