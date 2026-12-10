"use client";

import { useRef, useState } from "react";
import { ExpandIcon, ExternalIcon, PlayIcon } from "./icons";

/**
 * The game runs from GitHub Pages inside a frame. It only loads after a tap,
 * so the page stays fast and a game's sound doesn't start on its own.
 * iPhone Safari can't make a frame fullscreen, so there the button opens the
 * game in its own tab instead.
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
      <div
        ref={wrap}
        className="card relative aspect-[4/3] overflow-hidden bg-black shadow-[var(--shadow-card)] sm:aspect-video"
      >
        {started ? (
          <iframe
            src={url}
            title={title}
            className="absolute inset-0 h-full w-full border-0"
            allow="fullscreen; autoplay; gamepad; accelerometer; gyroscope"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setStarted(true)}
            className="group absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_60%,color-mix(in_oklab,var(--brand-to)_30%,transparent),transparent_65%)]"
          >
            <span className="flex flex-col items-center gap-4">
              <span className="grid size-20 place-items-center rounded-full bg-[image:var(--grad-brand)] text-white shadow-[0_10px_40px_color-mix(in_oklab,var(--brand-to)_50%,transparent)] transition group-hover:scale-110 group-active:scale-95">
                <PlayIcon size={32} />
              </span>
              <span className="font-display text-xl font-bold">Tap to play</span>
            </span>
          </button>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => { setStarted(true); fullscreen(); }} className="btn btn-secondary">
          <ExpandIcon size={18} /> Fullscreen
        </button>
        <a href={url} target="_blank" rel="noreferrer" className="btn btn-ghost">
          <ExternalIcon size={18} /> Open in new tab
        </a>
      </div>
    </div>
  );
}
