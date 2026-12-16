"use client";

import React, { useCallback, useEffect, useState } from "react";
import type {
  MembershipForm,
  MembershipQuestion,
  QuestionType,
} from "@/lib/store/membership";

const TYPE_LABELS: Record<QuestionType, string> = {
  short: "Short answer",
  long: "Long answer",
  multiple_choice: "Multiple choice",
  checkboxes: "Checkboxes",
  dropdown: "Dropdown",
  email: "Email",
  phone: "Phone number",
  date: "Date",
};
const OPTION_TYPES: QuestionType[] = ["multiple_choice", "checkboxes", "dropdown"];

async function json<T = unknown>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data && data.error) || `Request failed (${res.status})`);
  return data as T;
}

interface Application {
  id: string;
  submittedAt: string;
  answers: Record<string, string | string[]>;
}

function newQuestion(): MembershipQuestion {
  return {
    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    label: "",
    type: "short",
    description: "",
    placeholder: "",
    required: false,
    enabled: true,
    options: [],
  };
}

export default function MembershipAdmin() {
  const [draft, setDraft] = useState<MembershipForm | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [questionLabels, setQuestionLabels] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showApps, setShowApps] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await json<{ draft: MembershipForm; published: MembershipForm }>(
        "/api/admin/membership"
      );
      setDraft(data.draft);
      const apps = await json<{ questions: MembershipQuestion[]; applications: Application[] }>(
        "/api/admin/membership/applications"
      );
      setApplications(apps.applications);
      const labels: Record<string, string> = {};
      apps.questions.forEach((q) => (labels[q.id] = q.label));
      setQuestionLabels(labels);
    } catch (e) {
      setNotice({ type: "error", text: e instanceof Error ? e.message : "Failed to load form" });
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    json<{ draft: MembershipForm }>("/api/admin/membership")
      .then(async (data) => {
        if (cancelled) return;
        setDraft(data.draft);
        const apps = await json<{ questions: MembershipQuestion[]; applications: Application[] }>(
          "/api/admin/membership/applications"
        );
        if (cancelled) return;
        setApplications(apps.applications);
        const labels: Record<string, string> = {};
        apps.questions.forEach((q) => (labels[q.id] = q.label));
        setQuestionLabels(labels);
      })
      .catch((e) => {
        if (!cancelled) {
          setNotice({ type: "error", text: e instanceof Error ? e.message : "Failed to load form" });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function update(patch: Partial<MembershipForm>) {
    setDraft((d) => (d ? { ...d, ...patch } : d));
  }

  function updateQuestion(id: string, patch: Partial<MembershipQuestion>) {
    setDraft((d) =>
      d ? { ...d, questions: d.questions.map((q) => (q.id === id ? { ...q, ...patch } : q)) } : d
    );
  }

  function moveQuestion(id: string, dir: -1 | 1) {
    setDraft((d) => {
      if (!d) return d;
      const qs = [...d.questions];
      const i = qs.findIndex((q) => q.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= qs.length) return d;
      [qs[i], qs[j]] = [qs[j], qs[i]];
      return { ...d, questions: qs };
    });
  }

  async function saveDraft() {
    if (!draft) return;
    setBusy(true);
    setNotice(null);
    try {
      await json("/api/admin/membership", {
        method: "PUT",
        body: JSON.stringify(draft),
      });
      setNotice({ type: "success", text: "Draft saved. The live form is unchanged until you publish." });
    } catch (e) {
      setNotice({ type: "error", text: e instanceof Error ? e.message : "Save failed" });
    } finally {
      setBusy(false);
    }
  }

  async function publish() {
    if (!draft) return;
    setBusy(true);
    setNotice(null);
    try {
      await json("/api/admin/membership", { method: "PUT", body: JSON.stringify(draft) });
      await json("/api/admin/membership/publish", { method: "POST" });
      setNotice({ type: "success", text: "Published! The live application form now uses these questions." });
      load();
    } catch (e) {
      setNotice({ type: "error", text: e instanceof Error ? e.message : "Publish failed" });
    } finally {
      setBusy(false);
    }
  }

  if (!draft) {
    return (
      <div>
        <div className="adm-section-head"><div><h1>membership</h1><p>Loading form builder…</p></div></div>
        {notice && <div className={`adm-alert ${notice.type}`}>{notice.text}</div>}
      </div>
    );
  }

  return (
    <div>
      <div className="adm-section-head">
        <div>
          <h1>membership form builder</h1>
          <p>
            Edit the application questions below. <strong>Save draft</strong> keeps changes private;{" "}
            <strong>Publish</strong> makes them live on the public Join page. Disabled questions are hidden.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="adm-btn adm-btn-ghost" type="button" onClick={() => setShowPreview((v) => !v)}>
            {showPreview ? "Hide preview" : "Preview draft"}
          </button>
          <button className="adm-btn adm-btn-ghost" type="button" onClick={() => setShowApps((v) => !v)}>
            Applications ({applications.length})
          </button>
        </div>
      </div>

      {notice && <div className={`adm-alert ${notice.type}`}>{notice.text}</div>}

      {showPreview && (
        <form className="adm-form" style={{ marginBottom: 20 }} onSubmit={(e) => e.preventDefault()}>
          <h3>Preview (draft)</h3>
          <p style={{ color: "#888" }}>{draft.description}</p>
          {draft.questions.filter((q) => q.enabled).map((q) => (
            <div className="adm-field" key={q.id}>
              <label className="adm-label">
                {q.label || "(untitled)"} {q.required && <span style={{ color: "#FF4500" }}>*</span>}
                <span style={{ color: "#999", fontWeight: 500 }}> — {TYPE_LABELS[q.type]}</span>
              </label>
              {q.type === "long" ? (
                <textarea className="adm-textarea" rows={3} placeholder={q.placeholder} disabled />
              ) : (
                <input className="adm-input" placeholder={q.placeholder} disabled />
              )}
              {OPTION_TYPES.includes(q.type) && (
                <p style={{ color: "#999", fontSize: 13 }}>Options: {q.options.join(" · ") || "(none)"}</p>
              )}
            </div>
          ))}
        </form>
      )}

      {showApps && (
        <div className="adm-form" style={{ marginBottom: 20 }}>
          <h3>Submitted applications ({applications.length})</h3>
          {applications.length === 0 ? (
            <p style={{ color: "#888" }}>No applications yet. Submissions from the website form appear here.</p>
          ) : (
            [...applications].reverse().map((a) => (
              <div key={a.id} style={{ borderTop: "1px solid #eee", padding: "12px 0" }}>
                <strong>{new Date(a.submittedAt).toLocaleString()}</strong>
                {Object.entries(a.answers).map(([qid, val]) => (
                  <p key={qid} style={{ margin: "4px 0", color: "#444" }}>
                    <span style={{ color: "#888" }}>{questionLabels[qid] || qid}:</span>{" "}
                    {Array.isArray(val) ? val.join(", ") : val}
                  </p>
                ))}
              </div>
            ))
          )}
        </div>
      )}

      <form className="adm-form" onSubmit={(e) => e.preventDefault()}>
        <h3>Form settings</h3>
        <div className="adm-field">
          <label className="adm-label">Form title</label>
          <input className="adm-input" value={draft.title} onChange={(e) => update({ title: e.target.value })} />
        </div>
        <div className="adm-field">
          <label className="adm-label">Description</label>
          <textarea className="adm-textarea" rows={2} value={draft.description} onChange={(e) => update({ description: e.target.value })} />
        </div>
        <div className="adm-field">
          <label className="adm-label">Confirmation message (shown after submit)</label>
          <textarea className="adm-textarea" rows={2} value={draft.confirmationMessage} onChange={(e) => update({ confirmationMessage: e.target.value })} />
        </div>
        <div className="adm-field-row">
          <div className="adm-field">
            <label className="adm-label">Submit button text</label>
            <input className="adm-input" value={draft.submitText} onChange={(e) => update({ submitText: e.target.value })} />
          </div>
          <div className="adm-field">
            <label className="adm-label">Applications status</label>
            <label style={{ display: "flex", gap: 8, alignItems: "center", paddingTop: 10 }}>
              <input
                type="checkbox"
                checked={draft.open}
                onChange={(e) => update({ open: e.target.checked })}
                style={{ accentColor: "#FF4500", width: 18, height: 18 }}
              />
              Open for applications
            </label>
          </div>
        </div>
      </form>

      <div className="adm-section-head" style={{ marginTop: 28 }}>
        <div><h1 style={{ fontSize: 22 }}>questions</h1></div>
        <button
          className="adm-btn adm-btn-primary"
          type="button"
          onClick={() => update({ questions: [...draft.questions, newQuestion()] })}
        >
          + Add question
        </button>
      </div>

      {draft.questions.map((q, i) => (
        <form key={q.id} className="adm-form" style={{ marginBottom: 14 }} onSubmit={(e) => e.preventDefault()}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <h3 style={{ margin: 0 }}>
              Q{i + 1}. {q.label || "(untitled question)"}
              {!q.enabled && <span className="adm-badge" style={{ marginLeft: 8 }}>disabled</span>}
            </h3>
            <div style={{ display: "flex", gap: 6 }}>
              <button className="adm-btn adm-btn-ghost adm-btn-sm" type="button" onClick={() => moveQuestion(q.id, -1)}>↑</button>
              <button className="adm-btn adm-btn-ghost adm-btn-sm" type="button" onClick={() => moveQuestion(q.id, 1)}>↓</button>
              <button
                className="adm-btn adm-btn-danger adm-btn-sm"
                type="button"
                onClick={() => update({ questions: draft.questions.filter((x) => x.id !== q.id) })}
              >
                Delete
              </button>
            </div>
          </div>

          <div className="adm-field-row">
            <div className="adm-field">
              <label className="adm-label">Question</label>
              <input className="adm-input" value={q.label} onChange={(e) => updateQuestion(q.id, { label: e.target.value })} placeholder="e.g. Why do you want to join?" />
            </div>
            <div className="adm-field">
              <label className="adm-label">Type</label>
              <select
                className="adm-select"
                value={q.type}
                onChange={(e) => updateQuestion(q.id, { type: e.target.value as QuestionType })}
              >
                {(Object.keys(TYPE_LABELS) as QuestionType[]).map((t) => (
                  <option key={t} value={t}>{TYPE_LABELS[t]}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="adm-field-row">
            <div className="adm-field">
              <label className="adm-label">Description (helper text)</label>
              <input className="adm-input" value={q.description} onChange={(e) => updateQuestion(q.id, { description: e.target.value })} />
            </div>
            <div className="adm-field">
              <label className="adm-label">Placeholder</label>
              <input className="adm-input" value={q.placeholder} onChange={(e) => updateQuestion(q.id, { placeholder: e.target.value })} />
            </div>
          </div>

          {OPTION_TYPES.includes(q.type) && (
            <div className="adm-field">
              <label className="adm-label">Options (one per line)</label>
              <textarea
                className="adm-textarea"
                rows={4}
                value={q.options.join("\n")}
                onChange={(e) => updateQuestion(q.id, { options: e.target.value.split("\n") })}
              />
            </div>
          )}

          <div style={{ display: "flex", gap: 22, flexWrap: "wrap" }}>
            <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input type="checkbox" checked={q.required} onChange={(e) => updateQuestion(q.id, { required: e.target.checked })} style={{ accentColor: "#FF4500", width: 17, height: 17 }} />
              Required
            </label>
            <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input type="checkbox" checked={q.enabled} onChange={(e) => updateQuestion(q.id, { enabled: e.target.checked })} style={{ accentColor: "#FF4500", width: 17, height: 17 }} />
              Enabled
            </label>
          </div>
        </form>
      ))}

      <div className="adm-form-actions" style={{ marginTop: 8 }}>
        <button className="adm-btn adm-btn-ghost" type="button" disabled={busy} onClick={saveDraft}>
          Save draft
        </button>
        <button className="adm-btn adm-btn-primary" type="button" disabled={busy} onClick={publish}>
          {busy ? "Working…" : "Publish form"}
        </button>
      </div>
      <p style={{ color: "#888", fontSize: 13 }}>
        Publishing updates the live Join page immediately. To mirror these questions into Google Forms, use the
        Integrations tab after connecting the club Google account.
      </p>
    </div>
  );
}
