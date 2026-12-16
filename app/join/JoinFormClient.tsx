"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { MembershipForm, MembershipQuestion } from "@/lib/store/membership";

type Answers = Record<string, string | string[]>;

function Field({
  q,
  value,
  error,
  onChange,
}: {
  q: MembershipQuestion;
  value: string | string[] | undefined;
  error?: string;
  onChange: (v: string | string[]) => void;
}) {
  const id = `join-${q.id}`;
  const str = typeof value === "string" ? value : "";
  const arr = Array.isArray(value) ? value : [];

  return (
    <div className="join-field">
      <label htmlFor={id}>
        {q.label} {q.required && <span className="req">*</span>}
      </label>
      {q.description && <p className="hint">{q.description}</p>}

      {q.type === "long" && (
        <textarea
          id={id}
          className="join-textarea"
          rows={4}
          placeholder={q.placeholder}
          value={str}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      {q.type === "dropdown" && (
        <select
          id={id}
          className="join-select"
          value={str}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">{q.placeholder || "Select..."}</option>
          {q.options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      )}

      {q.type === "multiple_choice" &&
        q.options.map((o) => (
          <label key={o} className="join-check">
            <input
              type="radio"
              name={id}
              checked={str === o}
              onChange={() => onChange(o)}
            />
            {o}
          </label>
        ))}

      {q.type === "checkboxes" &&
        q.options.map((o) => (
          <label key={o} className="join-check">
            <input
              type="checkbox"
              checked={arr.includes(o)}
              onChange={(e) =>
                onChange(e.target.checked ? [...arr, o] : arr.filter((v) => v !== o))
              }
            />
            {o}
          </label>
        ))}

      {(q.type === "short" || q.type === "email" || q.type === "phone" || q.type === "date") && (
        <input
          id={id}
          className="join-input"
          type={q.type === "date" ? "date" : q.type === "email" ? "email" : q.type === "phone" ? "tel" : "text"}
          placeholder={q.placeholder}
          value={str}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      {error && (
        <p role="alert" style={{ color: "#FF4500", fontSize: 13, fontWeight: 700, margin: "8px 0 0" }}>
          {error}
        </p>
      )}
    </div>
  );
}

export default function JoinFormClient({ form }: { form: MembershipForm }) {
  const [answers, setAnswers] = useState<Answers>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState("");

  const visibleQuestions = form.questions.filter((q) => q.enabled);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (done || submitting) return;
    setSubmitting(true);
    setFormError("");
    try {
      const res = await fetch("/api/membership/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        setFormError(data.error || "Something went wrong. Please try again.");
        return;
      }
      setDone(true);
    } catch {
      setFormError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!form.open) {
    return (
      <div className="join-form-card">
        <div className="join-closed">
          <h2 style={{ marginTop: 0 }}>Applications are closed</h2>
          <p>{form.description || "Membership applications are not being accepted right now. Please check back later."}</p>
          <Link className="button button-outline" href="/">Back to home</Link>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="join-form-card">
        <div className="join-success" role="status">
          <div className="success-icon">✓</div>
          <h2 style={{ margin: "0 0 10px" }}>Application received</h2>
          <p style={{ color: "#555", maxWidth: 460, margin: "0 auto 22px" }}>{form.confirmationMessage}</p>
          <Link className="button button-primary" href="/">Back to home</Link>
        </div>
      </div>
    );
  }

  return (
    <form className="join-form-card" onSubmit={handleSubmit} noValidate>
      {visibleQuestions.map((q) => (
        <Field
          key={q.id}
          q={q}
          value={answers[q.id]}
          error={errors[q.id]}
          onChange={(v) => {
            setAnswers((prev) => ({ ...prev, [q.id]: v }));
            setErrors((prev) => ({ ...prev, [q.id]: "" }));
          }}
        />
      ))}
      {formError && (
        <p role="alert" style={{ color: "#FF4500", fontWeight: 700 }}>
          {formError}
        </p>
      )}
      <button type="submit" className="button button-primary" disabled={submitting} style={{ width: "100%", minHeight: 56 }}>
        {submitting ? "Submitting..." : form.submitText || "Submit Application"}
      </button>
      <p style={{ color: "#999", fontSize: 13, textAlign: "center", marginTop: 14 }}>
        Your application is reviewed by the ATOM Robotics Club team.
      </p>
    </form>
  );
}
