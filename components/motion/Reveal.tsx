"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

/** Shared spring presets — one motion language across the whole site. */
export const SPRING = { type: "spring" as const, stiffness: 90, damping: 18, mass: 0.9 };
export const SPRING_SNAPPY = { type: "spring" as const, stiffness: 260, damping: 24, mass: 0.7 };
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/** React Bits "AnimatedContent" — scroll-triggered reveal with blur + rise. */
export default function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "section" | "article" | "li";
}) {
  const reduce = useReducedMotion();
  const components = { div: motion.div, section: motion.section, article: motion.article, li: motion.li };
  const Comp = components[as];
  if (reduce) return <Comp className={className}>{children}</Comp>;
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ ...SPRING, delay }}
    >
      {children}
    </Comp>
  );
}
