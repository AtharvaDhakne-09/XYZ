"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useScroll, useSpring } from "motion/react";
import Magnet from "./motion/Magnet";

const LINKS = [
  { label: "Home", href: "#top", id: "top" },
  { label: "About", href: "#about", id: "about" },
  { label: "Pillars", href: "#departments", id: "departments" },
  { label: "Projects", href: "#projects", id: "projects" },
  { label: "Team", href: "#team", id: "team" },
  { label: "Events", href: "#events", id: "events" },
  { label: "Blog", href: "#blog", id: "blog" },
] as const;

export default function Nav() {
  const [active, setActive] = useState("top");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.4 });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      if (window.scrollY < 100) setActive("top");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    LINKS.forEach((l) => {
      const el = document.getElementById(l.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <motion.header
      className={`site-header floating-nav ${scrolled ? "nav-scrolled" : ""}`}
      initial={{ y: -72, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 120, damping: 20 }}
    >
      <div className="nav-shell">
        <a className="brand" href="#top" aria-label="ATOM Robotics Club — home">
          <span className="brand-stack">
            <strong className="brand-name">ATOM</strong>
            <span className="brand-club">Robotics Club</span>
            <span className="brand-motto">Learn. Build. Deploy. Impact.</span>
          </span>
        </a>

        <nav aria-label="Primary navigation">
          {LINKS.map((link) => (
            <a
              key={link.id}
              href={link.href}
              className={active === link.id ? "nav-link active" : "nav-link"}
              aria-current={active === link.id ? "true" : undefined}
            >
              {active === link.id && (
                <motion.span
                  className="nav-active-pill"
                  layoutId="nav-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span className="nav-link-label">{link.label}</span>
            </a>
          ))}
        </nav>

        <Magnet strength={0.25} className="nav-cta-wrap">
          <a className="button button-join" href="/join">
            Join Us <span aria-hidden="true">→</span>
          </a>
        </Magnet>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <motion.span animate={open ? { rotate: 45, y: 4 } : { rotate: 0, y: 0 }} />
          <motion.span animate={open ? { opacity: 0 } : { opacity: 1 }} />
          <motion.span animate={open ? { rotate: -45, y: -4 } : { rotate: 0, y: 0 }} />
        </button>
      </div>

      <motion.div className="scroll-progress" style={{ scaleX: progress }} aria-hidden="true" />

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ type: "spring", stiffness: 160, damping: 24 }}
          >
            <nav aria-label="Mobile navigation">
              {LINKS.map((link, i) => (
                <motion.a
                  key={link.id}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, x: -18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ delay: 0.05 + i * 0.05, type: "spring", stiffness: 200, damping: 22 }}
                  className={active === link.id ? "mobile-link active" : "mobile-link"}
                >
                  <span className="mobile-link-num">0{i + 1}</span> {link.label}
                  <span aria-hidden="true">→</span>
                </motion.a>
              ))}
              <motion.a
                href="/join"
                onClick={() => setOpen(false)}
                className="button button-primary mobile-join"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.38 }}
              >
                Join the Club →
              </motion.a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
