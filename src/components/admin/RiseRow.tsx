"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { riseIn, spring, springSoft } from "@/lib/motion";

const STAGGER_STEP = 0.04; // the house stagger step (upstream motion.ts)

/**
 * A list row on the board recipe (`riseIn`): rises 6px out of a 3px blur on
 * first paint, staggered by the house step. `layout` is what makes ▲ ▼ read as
 * the row MOVING: the server re-renders the list in its new order, and the
 * same keyed row springs to its new slot instead of jumping.
 */
export function RiseRow({ i, dim, children }: { i: number; dim: boolean; children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.li
      layout={!reduce}
      variants={riseIn}
      initial={reduce ? false : "hidden"}
      animate="visible"
      transition={reduce ? { duration: 0 } : { ...springSoft, delay: Math.min(i, 12) * STAGGER_STEP, layout: spring }}
      className={`rf-card flex flex-col gap-3 p-3 transition-opacity duration-200 sm:flex-row sm:items-center ${dim ? "opacity-55" : ""}`}
    >
      {children}
    </motion.li>
  );
}
