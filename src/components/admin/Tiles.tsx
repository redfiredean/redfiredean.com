"use client";

import Link from "next/link";
import type { Route } from "next";
import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { fadeRise, staggerParent, stillFadeRise, stillParent } from "@/lib/motion";

export type Tile = { href: Route; title: string; sub: string; icon: ReactNode };

/** The dashboard's doors: GradTile icon, name, count — cascading in on the house stagger. */
export function Tiles({ tiles }: { tiles: Tile[] }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      variants={reduce ? stillParent : staggerParent}
      initial="hidden"
      animate="visible"
      className="grid gap-4 sm:grid-cols-2"
    >
      {tiles.map((t) => (
        <motion.div key={t.href} variants={reduce ? stillFadeRise : fadeRise}>
          <Link href={t.href} className="rf-card rf-card-link group flex items-center gap-4 p-5">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-[10px] bg-[image:var(--grad-brand)] text-white shadow-glow transition-[scale] duration-300 ease-spring group-hover:scale-105 [&_svg]:size-6">
              {t.icon}
            </span>
            <span className="min-w-0">
              <span className="text-fg block text-[17px] font-semibold tracking-[-0.01em]">{t.title}</span>
              <span className="text-fg-muted text-[13px]">{t.sub}</span>
            </span>
            <span className="text-fg-faint ml-auto transition-[translate,color] duration-200 ease-spring group-hover:translate-x-[3px] group-hover:text-fg">
              →
            </span>
          </Link>
        </motion.div>
      ))}
    </motion.div>
  );
}
