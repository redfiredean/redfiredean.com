/* VENDORED from screenspace-ai@8a4140d4 – do not edit here. Change it upstream, then run `pnpm kit:sync`. */
/**
 * The signature background. Three layers sit behind every page, back to front:
 *
 *   -3  four drifting colour blobs, heavily blurred and screen-blended
 *   -1  a masked dot grid over a radial vignette
 *        (-2 is the launcher's chapter wash, `_components/launcher/chapter-wash.tsx`)
 *
 * Static markup, so this stays a server component. The body's two radial
 * washes are NOT this — they are in globals.css and sit under everything here.
 * Without these layers the ground reads flat and the page looks wrong even
 * though every token is correct.
 */
export function SignatureBackground() {
  return (
    <>
      <div className="bg-smoke" aria-hidden="true">
        <div className="blob b1" />
        <div className="blob b2" />
        <div className="blob b3" />
        <div className="blob b4" />
      </div>
      <div id="dot-overlay" aria-hidden="true" />
    </>
  );
}
