"use client";

import { useRef, type ReactNode, type MouseEvent } from "react";

/** React Bits "SpotlightCard" — soft light follows the pointer (theme orange). */
export default function SpotlightCard({
  children,
  className = "",
  spotlightColor = "rgba(255, 69, 0, 0.14)",
}: {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function onMove(e: MouseEvent) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  }

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      className={`spotlight-card ${className}`}
      style={{ "--spot": spotlightColor } as React.CSSProperties}
    >
      {children}
    </div>
  );
}
