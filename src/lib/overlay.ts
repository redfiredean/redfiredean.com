import { useSyncExternalStore } from "react";

/**
 * Whether a modal is covering the page. The smoke parks while one is open (its
 * `paused` prop), so the blurred scrim over it never has to recompute.
 */
let open = 0;
const listeners = new Set<() => void>();

export function setOverlayOpen(on: boolean) {
  open = Math.max(0, open + (on ? 1 : -1));
  for (const l of listeners) l();
}

export function useOverlayOpen() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => open > 0,
    () => false,
  );
}
