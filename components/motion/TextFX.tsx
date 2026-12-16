"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

/**
 * React Bits "SplitText" — per-character masked reveal.
 * Words are wrapped in nowrap containers so the browser can never break
 * a word mid-way (prevents "TOMORRO" / "W" isolated-letter wraps).
 */
export function SplitText({
  text,
  className,
  delay = 0,
  stagger = 0.028,
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <span className={className}>{text}</span>;
  const words = text.split(" ");
  let charIndex = 0;
  return (
    <span className={className} aria-label={text}>
      {words.map((word, wi) => (
        <span
          key={wi}
          aria-hidden="true"
          style={{
            display: "inline-block",
            whiteSpace: "nowrap",
            marginRight: wi < words.length - 1 ? "0.28em" : undefined,
          }}
        >
          {word.split("").map((ch) => {
            const i = charIndex++;
            return (
              <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom" }}>
                <motion.span
                  style={{ display: "inline-block", willChange: "transform" }}
                  initial={{ y: "115%" }}
                  animate={{ y: "0%" }}
                  transition={{ type: "spring", stiffness: 160, damping: 22, delay: delay + i * stagger }}
                >
                  {ch}
                </motion.span>
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
}

/** React Bits "BlurText" — words resolve from soft-focus blur, staggered. */
export function BlurText({
  children,
  className,
  delay = 0,
}: {
  children: string;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  const words = children.split(" ");
  if (reduce) return <span className={className}>{children}</span>;
  return (
    <span className={className} aria-label={children}>
      {words.map((w, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          style={{ display: "inline-block", willChange: "filter, transform, opacity" }}
          initial={{ opacity: 0, y: 14, filter: "blur(10px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ type: "spring", stiffness: 120, damping: 20, delay: delay + i * 0.07 }}
        >
          {w}
          {i < words.length - 1 ? "\u00A0" : ""}
        </motion.span>
      ))}
    </span>
  );
}

/** React Bits "GradientText" — living gradient in the club's orange palette. */
export function GradientText({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={`gradient-text ${className ?? ""}`}>{children}</span>
  );
}

/** React Bits "ShinyText" — a sheen sweeps across on a loop (theme-tinted). */
export function ShinyText({ children, className }: { children: string; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <span className={`shiny-text ${reduce ? "shiny-static" : ""} ${className ?? ""}`} data-text={children}>
      {children}
    </span>
  );
}
