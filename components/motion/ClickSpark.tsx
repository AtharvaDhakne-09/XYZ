"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** React Bits "ClickSpark" — small orange sparks burst at every click. */
export default function ClickSpark({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    function handler(e: globalThis.MouseEvent) {
      for (let i = 0; i < 8; i++) {
        const s = document.createElement("span");
        s.className = "click-spark-particle";
        const angle = (i / 8) * Math.PI * 2;
        const dist = 26 + Math.random() * 18;
        s.style.left = `${e.clientX}px`;
        s.style.top = `${e.clientY}px`;
        s.style.setProperty("--sx", `${Math.cos(angle) * dist}px`);
        s.style.setProperty("--sy", `${Math.sin(angle) * dist}px`);
        document.body.appendChild(s);
        window.setTimeout(() => s.remove(), 550);
      }
    }
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, []);

  return <div ref={ref}>{children}</div>;
}
