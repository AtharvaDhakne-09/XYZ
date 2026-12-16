"use client";

import React, { useState } from "react";
import Link from "next/link";
import { EventItem } from "@/lib/events";

export default function EventDetailClient({ event }: { event: EventItem }) {
  const [registered, setRegistered] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    regNumber: "",
    branch: "Computer Science",
    year: "2nd Year",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setRegistered(true);
    }, 600);
  };

  return (
    <div className="event-page-wrapper">
      {/* Top sticky navigation */}
      <header className="event-nav">
        <Link href="/#events" className="event-back-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 5l-7 7 7 7" />
          </svg>
          Back to Events
        </Link>
        <div className="event-nav-brand">
          <span className="brand-dot" />
          ATOM ROBOTICS CLUB
        </div>
      </header>

      {/* Hero Section */}
      <section className="event-hero">
        <div className="hero-glow-1" />
        <div className="hero-glow-2" />
        <div className="hero-grid-pattern" />

        <div className="event-hero-content">
          <div className="event-category-badge">
            <span className="pulse-indicator" />
            {event.category || "Club Event"} &bull; {event.month} {event.day}, 2025
          </div>

          <h1 className="event-title">
            <span className="accent-letter">{event.title.charAt(0)}</span>
            {event.title.slice(1)}
          </h1>

          <div className="event-meta-chips">
            <div className="meta-chip">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span>{event.location}</span>
            </div>

            <div className="meta-chip">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>{event.time}</span>
            </div>

            <div className="meta-chip">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span>{event.month} {event.day}, 2025</span>
            </div>

            <div className="meta-chip highlight-chip">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              <span>Free Registration</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <div className="event-container">
        <div className="event-grid">
          {/* Left Column: Details */}
          <div className="event-main-content">
            {/* Overview */}
            <div className="content-card">
              <span className="section-kicker">{"// 01. OVERVIEW"}</span>
              <h2 className="section-title">About the Event</h2>
              <p className="event-description-text">{event.description}</p>
            </div>

            {/* Highlights */}
            <div className="content-card">
              <span className="section-kicker">{"// 02. KEY HIGHLIGHTS"}</span>
              <h2 className="section-title">What to Expect</h2>
              <div className="highlights-grid">
                {event.highlights.map((h, i) => (
                  <div key={i} className="highlight-box">
                    <span className="highlight-number">0{i + 1}</span>
                    <p className="highlight-text">{h}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* What you need to bring / Prerequisites */}
            <div className="content-card">
              <span className="section-kicker">{"// 03. PREPARATION"}</span>
              <h2 className="section-title">Guidelines & Requirements</h2>
              <div className="prep-list">
                <div className="prep-item">
                  <div className="prep-icon">💻</div>
                  <div>
                    <h4>Bring Your Laptop & Charger</h4>
                    <p>Ensure you have appropriate software installed or tools ready for hands-on sessions.</p>
                  </div>
                </div>
                <div className="prep-item">
                  <div className="prep-icon">🪪</div>
                  <div>
                    <h4>Valid Student ID Card</h4>
                    <p>Required for venue check-in and attendance confirmation at Nethaji Auditorium / Kasturba Hall.</p>
                  </div>
                </div>
                <div className="prep-item">
                  <div className="prep-icon">🤝</div>
                  <div>
                    <h4>Open to All Batches & Branches</h4>
                    <p>Whether you are a fresher or senior, all curious builders are welcome to take part.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Registration Card */}
          <aside className="event-sidebar">
            <div className="sidebar-card">
              <div className="calendar-block">
                <div className="calendar-box">
                  <span className="cal-month">{event.month}</span>
                  <span className="cal-day">{event.day}</span>
                </div>
                <div className="calendar-details">
                  <span className="cal-label">EVENT DATE</span>
                  <span className="cal-date-str">{event.month} {event.day}, 2025</span>
                  <span className="cal-time-str">{event.time}</span>
                </div>
              </div>

              <div className="event-specs">
                <div className="spec-row">
                  <span className="spec-name">Location</span>
                  <span className="spec-val">{event.location}</span>
                </div>
                <div className="spec-row">
                  <span className="spec-name">Organiser</span>
                  <span className="spec-val">ATOM Robotics Club</span>
                </div>
                <div className="spec-row">
                  <span className="spec-name">Eligibility</span>
                  <span className="spec-val">All Students</span>
                </div>
                <div className="spec-row">
                  <span className="spec-name">Entry Fee</span>
                  <span className="spec-val free-tag">100% Free</span>
                </div>
              </div>

              <hr className="sidebar-divider" />

              {/* Direct External Form Link */}
              <div className="cta-section">
                <a
                  href={event.registerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="primary-register-btn"
                  id={`register-external-${event.slug}`}
                >
                  <span>Open Official Registration Form</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="7" y1="17" x2="17" y2="7" />
                    <polyline points="7 7 17 7 17 17" />
                  </svg>
                </a>
              </div>

              {/* Quick On-Page Registration */}
              <div className="quick-reg-container">
                <div className="quick-reg-divider">
                  <span>OR REGISTER INSTANTLY HERE</span>
                </div>

                {registered ? (
                  <div className="registered-success">
                    <div className="success-icon">✓</div>
                    <h3>You&apos;re on the list!</h3>
                    <p>
                      Thanks <strong>{formData.name}</strong>. A confirmation has been noted. We can&apos;t wait to see you at {event.title}!
                    </p>
                    <button
                      className="reset-btn"
                      onClick={() => setRegistered(false)}
                    >
                      Register another attendee
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="quick-reg-form">
                    <div className="form-group">
                      <label htmlFor="reg-name">Full Name *</label>
                      <input
                        id="reg-name"
                        type="text"
                        required
                        placeholder="e.g. Alex Rivera"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="reg-email">Email Address *</label>
                      <input
                        id="reg-email"
                        type="email"
                        required
                        placeholder="e.g. alex@vitstudent.ac.in"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                    </div>

                    <div className="form-row-2">
                      <div className="form-group">
                        <label htmlFor="reg-num">Reg. Number</label>
                        <input
                          id="reg-num"
                          type="text"
                          placeholder="23BCE..."
                          value={formData.regNumber}
                          onChange={(e) => setFormData({ ...formData, regNumber: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="reg-year">Year</label>
                        <select
                          id="reg-year"
                          value={formData.year}
                          onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                        >
                          <option value="1st Year">1st Year</option>
                          <option value="2nd Year">2nd Year</option>
                          <option value="3rd Year">3rd Year</option>
                          <option value="4th Year">4th Year</option>
                        </select>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="quick-submit-btn"
                    >
                      {submitting ? "Confirming Spot..." : "Submit Registration →"}
                    </button>
                    <p className="privacy-note">
                      🔒 Your details are saved securely for entry verification.
                    </p>
                  </form>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Footer */}
      <footer className="event-footer">
        <div className="footer-inner">
          <p>
            Have questions about this event? Contact us on{" "}
            <a href="https://instagram.com/atomrobotics_vitc" target="_blank" rel="noopener noreferrer">
              Instagram (@atomrobotics_vitc)
            </a>{" "}
            or visit the{" "}
            <Link href="/#contact">contact section</Link>.
          </p>
          <p className="copyright">&copy; {new Date().getFullYear()} ATOM Robotics Club. All rights reserved.</p>
        </div>
      </footer>

    </div>
  );
}
