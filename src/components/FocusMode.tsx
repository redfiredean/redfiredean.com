"use client";

import { useEffect } from "react";

/**
 * Notes whether the visitor is using a mouse or touch (`data-pointer` on
 * <html>) or the keyboard. Some browsers draw the focus ring after a click
 * too; red-fire.css hides it while `data-pointer` is set, and the first key
 * press brings it straight back, so keyboard users always see where they are.
 */
export function FocusMode() {
  useEffect(() => {
    const root = document.documentElement;
    const pointer = () => root.setAttribute("data-pointer", "");
    const keys = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      root.removeAttribute("data-pointer");
    };
    window.addEventListener("pointerdown", pointer, { capture: true, passive: true });
    window.addEventListener("keydown", keys, { capture: true });
    return () => {
      window.removeEventListener("pointerdown", pointer, { capture: true });
      window.removeEventListener("keydown", keys, { capture: true });
    };
  }, []);
  return null;
}
