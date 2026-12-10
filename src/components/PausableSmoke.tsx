"use client";

import { useOverlayOpen } from "@/lib/overlay";
import { SmokeBackground } from "./smoke-background";

/** The smoke, parked while a modal covers the page. */
export function PausableSmoke({ touch }: { touch: boolean }) {
  return <SmokeBackground touch={touch} paused={useOverlayOpen()} />;
}
