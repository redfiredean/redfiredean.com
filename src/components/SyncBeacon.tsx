"use client";

import { useEffect } from "react";

/**
 * Once per browser session, nudges the server to check GitHub and YouTube for
 * new stuff. The server throttles it, so it's cheap. Anything new shows up for
 * the next visitor.
 */
export function SyncBeacon() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem("rf-sync")) return;
      sessionStorage.setItem("rf-sync", "1");
    } catch {
      /* private mode */
    }
    const t = setTimeout(() => {
      if (!navigator.sendBeacon?.("/api/sync")) {
        void fetch("/api/sync", { method: "POST", keepalive: true });
      }
    }, 2500);
    return () => clearTimeout(t);
  }, []);
  return null;
}
