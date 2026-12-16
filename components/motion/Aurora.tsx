"use client";

import { useReducedMotion } from "motion/react";

/**
 * React Bits "Aurora"-style ambient light — soft drifting orange/peach washes
 * derived strictly from the club palette (#FF4500 / #FF6B35 / #FFF0EB).
 * Transform/opacity only — GPU friendly, no WebGL.
 */
export default function Aurora({ variant = "light" }: { variant?: "light" | "dark" }) {
  const reduce = useReducedMotion();
  return (
    <div className={`aurora aurora-${variant} ${reduce ? "aurora-static" : ""}`} aria-hidden="true">
      <span className="aurora-blob aurora-a" />
      <span className="aurora-blob aurora-b" />
      <span className="aurora-blob aurora-c" />
    </div>
  );
}
