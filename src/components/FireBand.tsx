import type { CSSProperties } from "react";

/* Soft tongues of fire licking up from the bottom edge of whatever holds it
   (the nav bar, the footer's last strip): a row of teardrop flames, each
   flickering on its own clock, blurred together into heat (`.rf-fire`). The
   parent must be positioned and set the band's height. `--x` places each one, `--w` / `--h`
   size it, `--d` / `--dl` set its pace and offset. A fixed pseudo-random
   spread, so server and browser render the same row. */
const FLAMES = Array.from({ length: 16 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  return {
    x: `${(i * 6.6 - 2 + r(1) * 2).toFixed(1)}%`,
    w: `${(5.5 + r(2) * 3.5).toFixed(1)}%`,
    h: `${Math.round(70 + r(3) * 55)}%`,
    d: (1.4 + r(4) * 1.3) * 1.25,
    dl: r(5) * 2.5,
  };
});

/** `pace` stretches every flicker: 1.5 is 50% slower. */
export function FireBand({ pace = 1 }: { pace?: number }) {
  return (
    <div aria-hidden className="rf-fire -z-10">
      <div>
        {FLAMES.map((f) => (
          <span
            key={f.x}
            style={
              {
                "--x": f.x,
                "--w": f.w,
                "--h": f.h,
                "--d": `${(f.d * pace).toFixed(2)}s`,
                "--dl": `-${(f.dl * pace).toFixed(2)}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
