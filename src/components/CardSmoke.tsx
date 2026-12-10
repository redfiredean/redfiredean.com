"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { SmokeBackground } from "./smoke-background";

/**
 * The smoke inside a hovered card, or a hovered `.rf-smoke-host` button. One simulation, not one per card: browsers
 * cap a page at about 16 WebGL contexts, and a grid has more cards than that.
 * React renders the canvas into a plain `<div>` (a portal), and this moves
 * that div into whichever card the pointer enters, so the simulation keeps
 * running and only its box changes. Entering a new card wipes the field;
 * leaving fades it out.
 *
 * Mouse and trackpad only: there's no hover on a phone.
 */
const CARD = { strength: 0.5, size: 2.85, force: 1.875 };
const BUTTON = { strength: 0.75, size: 7, force: 1.5 };

export function CardSmoke() {
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [kind, setKind] = useState<"card" | "button">("card");
  const reset = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = document.createElement("div");
    box.className = "rf-card-smoke";
    box.setAttribute("aria-hidden", "true");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the portal target only exists in the browser
    setHost(box);

    let current: HTMLElement | null = null;
    const onOver = (e: PointerEvent) => {
      const card = (e.target as Element | null)?.closest?.<HTMLElement>(".rf-card-link, .rf-smoke-host");
      if (!card) return;
      if (card !== current || !card.contains(box)) {
        current = card;
        const button = !card.classList.contains("rf-card-link");
        box.classList.remove("is-on");
        box.classList.toggle("is-button", button);
        setKind(button ? "button" : "card");
        reset.current?.();
        card.prepend(box);
      }
      box.classList.add("is-on");
    };
    const onOut = (e: PointerEvent) => {
      if (current && !current.contains(e.relatedTarget as Node | null)) box.classList.remove("is-on");
    };
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerout", onOut, { passive: true });
    return () => {
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      box.remove();
    };
  }, []);

  // A button is a fraction of a card's size, and puff size is relative to the
  // box, so a button gets smaller puffs (and less blur, in the CSS).
  const preset = kind === "card" ? CARD : BUTTON;
  return host
    ? createPortal(
        <SmokeBackground contained touch={false} palette="deep" speed={1.3} fade={2.3} className="" resetRef={reset} {...preset} />,
        host,
      )
    : null;
}
