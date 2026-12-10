"use client";

import { useSyncExternalStore } from "react";
import { SmokeBackground } from "../smoke-background";

/* screenspace-admin's `admin-ground.tsx`: the solid ground, the smoke (wide
   screens only, where there's a pointer to paint it), and the pinhole dot grid
   that turns the smoke into a field of dots. `.home-dot-grid` also takes the
   signature background's blobs out of the render (globals.css). */
const QUERY = "(min-width: 768px) and (hover: hover)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

export function AdminGround() {
  const wide = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
  return (
    <div aria-hidden="true">
      <div className="pointer-events-none fixed inset-0 z-[-1] bg-[var(--ground-solid)]" />
      {wide ? <SmokeBackground touch={false} /> : null}
      <div className="home-dot-grid" />
    </div>
  );
}
