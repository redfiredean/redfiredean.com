import { SmokeBackground } from "./smoke-background";

/**
 * ScreenSpace AI's `HomeGround` (`app/_components/launcher/launcher-frame.tsx`),
 * as written: three layers at z -1, stacked by DOM order and so painted over
 * the root's signature background — the solid full-bleed ground, the
 * cursor-reactive smoke, then a dot grid in the ground's own colour that the
 * smoke reads through. On a still page the grid matches the ground exactly and
 * no dot shows; where the pointer has been, the smoke shimmers through the
 * pinholes as a field of dots. `.home-dot-grid` also takes the signature
 * background's blurred blobs out of the render (globals.css), so nothing else
 * animates underneath.
 */
export function HomeGround({ smoke = true, touch = true }: { smoke?: boolean; touch?: boolean }) {
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[-1] bg-[var(--ground-solid)]" />
      {smoke ? <SmokeBackground touch={touch} /> : null}
      <div aria-hidden="true" className="home-dot-grid" />
    </>
  );
}
