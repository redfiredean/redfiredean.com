"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { springSoft } from "@/lib/motion";
import { ExpandIcon, ExternalIcon, PlayIcon } from "./icons";

/**
 * The game runs from GitHub Pages inside a frame, and only loads after a tap
 * so the page stays fast and no sound starts on its own. iPhone Safari can't
 * make a frame fullscreen, so there the button opens the game in its own tab.
 */
export function GamePlayer({ url, title }: { url: string; title: string }) {
  const [started, setStarted] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  function fullscreen() {
    const el = wrap.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null;
    if (el?.requestFullscreen) el.requestFullscreen().catch(() => window.open(url, "_blank"));
    else if (el?.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else window.open(url, "_blank");
  }

  return (
    <div>
      <div ref={wrap} className="rf-card relative aspect-[4/3] overflow-hidden bg-black shadow-card sm:aspect-video">
        {started && (
          <iframe
            src={url}
            title={title}
            className="absolute inset-0 h-full w-full border-0"
            allow="fullscreen; autoplay; gamepad; accelerometer; gyroscope"
            allowFullScreen
          />
        )}
        <AnimatePresence>
          {!started && (
            <motion.button
              type="button"
              onClick={() => setStarted(true)}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.25 }}
              className="group absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_60%,color-mix(in_oklab,var(--brand-to)_28%,transparent),transparent_65%)]"
            >
              <span className="flex flex-col items-center gap-4">
                <motion.span
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ ...springSoft, delay: 0.5 }}
                  className="grid size-20 place-items-center rounded-full bg-[image:var(--grad-press)] text-white shadow-glow-hover transition-[scale] duration-300 ease-spring group-hover:scale-110 group-active:scale-95"
                >
                  <PlayIcon size={32} />
                </motion.span>
                <span className="text-fg text-lg font-semibold">Tap to play</span>
              </span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setStarted(true);
            fullscreen();
          }}
          className="rf-btn rf-btn-secondary rf-btn-md"
        >
          <ExpandIcon /> Fullscreen
        </button>
        <a href={url} target="_blank" rel="noreferrer" className="rf-btn rf-btn-ghost rf-btn-md">
          <ExternalIcon /> Open in new tab
        </a>
      </div>
    </div>
  );
}
