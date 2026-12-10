"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { springSoft } from "@/lib/motion";
import { stopMusic } from "@/lib/music";
import { Cover } from "./Cover";
import { ExpandIcon, ExternalIcon, PlayIcon } from "./icons";

/**
 * The game runs from GitHub Pages inside a frame, and only loads after a tap
 * so the page stays fast and no sound starts on its own. iPhone Safari can't
 * make a frame fullscreen, so there the button opens the game in its own tab.
 * Until then it shows the game's picture. Starting a game stops the site's
 * music, since games bring their own.
 */
export function GamePlayer({ url, title, cover }: { url: string; title: string; cover?: string | null }) {
  const [started, setStarted] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  // Next keeps a page (or modal) you leave alive but hidden. Effects clean up
  // when it hides: unload the game so its sound stops with it.
  useEffect(() => () => setStarted(false), []);

  function start() {
    stopMusic();
    setStarted(true);
  }

  function fullscreen() {
    const el = wrap.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null;
    if (el?.requestFullscreen) el.requestFullscreen().catch(() => window.open(url, "_blank"));
    else if (el?.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else window.open(url, "_blank");
  }

  return (
    <div>
      <div ref={wrap} className="rf-card relative aspect-[4/3] overflow-hidden bg-black shadow-card">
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
              onClick={start}
              data-no-autosound
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.25 }}
              className="group absolute inset-0 grid place-items-center overflow-hidden [container-type:inline-size]"
            >
              <Cover src={cover} title={cover ? title : ""} className="transition-[scale,filter] duration-500 ease-spring group-hover:scale-[1.03]" />
              <span aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,rgb(0_0_0/0.25),rgb(0_0_0/0.6)_75%)]" />
              <span className="relative flex flex-col items-center gap-4">
                <motion.span
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ ...springSoft, delay: 0.5 }}
                  className="grid size-20 place-items-center rounded-full bg-[image:var(--grad-press)] text-white shadow-glow-hover transition-[scale] duration-300 ease-spring group-hover:scale-110 group-active:scale-95"
                >
                  <PlayIcon size={32} />
                </motion.span>
                <span className="text-lg font-semibold text-white [text-shadow:0_2px_12px_rgb(0_0_0/0.6)]">Tap to play</span>
              </span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          data-no-autosound
          onClick={() => {
            start();
            fullscreen();
          }}
          className="rf-btn rf-btn-secondary rf-btn-md rf-smoke-host"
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
