import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedForm, getIntegration } from "@/lib/store/membership";
import JoinFormClient from "./JoinFormClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Join ATOM Robotics Club | Membership Application",
  description: "Apply to join ATOM Robotics Club — robotics, AIoT and cloud. Learn. Build. Deploy. Impact.",
};

/** Turn a Google Forms share URL into its embeddable form. */
function toEmbedUrl(url: string): string {
  const base = url.split("?")[0];
  return base.endsWith("/viewform") ? `${base}?embedded=true` : base;
}

export default function JoinPage() {
  const form = getPublishedForm();
  const integration = getIntegration();
  const googleUrl = integration.googleFormUrl.trim();

  return (
    <>
      <header className="site-header">
        <div className="nav-shell">
          <Link className="brand" href="/">
            <span className="brand-stack">
              <strong className="brand-name">ATOM</strong>
              <span className="brand-club">Robotics Club</span>
              <span className="brand-motto">Learn. Build. Deploy. Impact.</span>
            </span>
          </Link>
          <Link className="button button-outline" href="/">
            ← Back to home
          </Link>
        </div>
      </header>

      <main>
        <section className="join-form-section">
          <p className="section-label">{"// MEMBERSHIP"}</p>
          <h1 style={{ fontSize: "clamp(36px,6vw,64px)", marginBottom: 14 }}>{form.title}</h1>
          {form.description && (
            <p className="body-copy" style={{ maxWidth: 640, marginBottom: 36 }}>
              {form.description}
            </p>
          )}

          {googleUrl ? (
            // Google Form is the live submission destination (responses land in
            // the club's Google account). The website form mirrors the same
            // published questions when no Google Form URL is configured.
            <div className="join-form-card" style={{ padding: 12 }}>
              <iframe
                title={form.title}
                src={toEmbedUrl(googleUrl)}
                width="100%"
                height="900"
                style={{ border: 0, borderRadius: 12, minHeight: 520 }}
                loading="lazy"
              >
                Loading…
              </iframe>
              <p style={{ textAlign: "center", color: "#888", fontSize: 13, padding: "10px 0 4px" }}>
                This form is hosted on Google Forms by ATOM Robotics Club.{" "}
                <a href={googleUrl} target="_blank" rel="noopener noreferrer" style={{ color: "var(--orange)", fontWeight: 700 }}>
                  Open in a new tab
                </a>
              </p>
            </div>
          ) : (
            <JoinFormClient form={form} />
          )}
        </section>
      </main>

      <footer className="arc-footer-dark">
        <div className="arc-footer-inner">
          <div className="arc-footer-left">
            <span className="arc-brand-name">ATOM</span>
            <span className="arc-brand-club">ROBOTICS CLUB</span>
            <span className="arc-brand-motto">Learn. Build. Deploy. Impact.</span>
          </div>
          <p style={{ color: "#94A3B8", fontSize: 13, margin: 0 }}>
            © {new Date().getFullYear()} ATOM Robotics Club. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
}
