"use client";

import { useEffect, useSyncExternalStore } from "react";
import { autoStart, isMusicPlaying, musicServerSnapshot, subscribeMusic, toggleMusic } from "@/lib/music";
import { FlameIcon } from "./icons";

/** The header's fire-sound switch. Off: a flame. On: three bouncing bars. */
export function MusicButton({ className = "" }: { className?: string }) {
  const on = useSyncExternalStore(subscribeMusic, isMusicPlaying, musicServerSnapshot);
  useEffect(() => autoStart(), []);

  return (
    <button
      type="button"
      data-music-toggle
      onClick={toggleMusic}
      aria-pressed={on}
      aria-label={on ? "Turn the fire sound off" : "Turn the fire sound on"}
      title={on ? "Turn the fire sound off" : "Turn the fire sound on"}
      className={`rf-btn rf-btn-md rf-smoke-host size-10 px-0 rf-btn-ghost ${on ? "bg-wash-3 text-accent hover:bg-wash-3" : ""} ${className}`}
    >
      {on ? (
        <span className="rf-eq" aria-hidden>
          <span />
          <span />
          <span />
        </span>
      ) : (
        <FlameIcon size={19} />
      )}
    </button>
  );
}
