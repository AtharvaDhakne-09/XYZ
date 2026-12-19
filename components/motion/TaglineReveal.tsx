"use client";

import { useRef, useEffect } from "react";
import { useReducedMotion } from "motion/react";

export default function TaglineReveal({ lines }: { lines: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (reduceMotion) {
      el.querySelectorAll("[data-word]").forEach((w) => {
        w.classList.add("tagline-word--active");
      });
      return;
    }

    const words = Array.from(el.querySelectorAll<HTMLElement>("[data-word]"));
    if (words.length === 0) return;

    let raf = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const word = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            word.classList.add("tagline-word--active");
          }
        });
      },
      { threshold: 0.8 }
    );

    words.forEach((w) => observer.observe(w));

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [reduceMotion]);

  return (
    <div ref={ref} className="tagline-reveal" role="text" aria-label={lines.join(" ")}>
      {lines.map((line, li) => (
        <div key={li} className="tagline-line" aria-hidden="true">
          {line.split(" ").map((word, wi) => (
            <span key={wi} data-word className="tagline-word">
              {word}
              {wi < line.split(" ").length - 1 ? "\u00A0" : ""}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
