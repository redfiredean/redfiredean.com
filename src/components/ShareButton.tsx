"use client";

import { useState } from "react";
import { CheckIcon, ShareIcon } from "./icons";

/**
 * Phones get their own share sheet; everywhere else the link is copied and the
 * button says so for a couple of seconds.
 */
export function ShareButton({
  path,
  title,
  className = "rf-btn rf-btn-secondary rf-btn-md",
  compact = false,
}: {
  path: string;
  title: string;
  className?: string;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = new URL(path, window.location.origin).toString();
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (touch && navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt("Copy this link:", url);
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const label = copied ? "Link copied" : "Share";
  return (
    <button
      type="button"
      onClick={share}
      className={className}
      aria-label={compact ? label : undefined}
      title={compact ? label : undefined}
    >
      {copied ? <CheckIcon size={18} /> : <ShareIcon size={18} />}
      {!compact && <span aria-live="polite">{label}</span>}
    </button>
  );
}
