/* eslint-disable @next/next/no-img-element */
import { FlameMark } from "./icons";

/** Hash a string to a small integer so each title gets a stable look. */
function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h);
}

const PALETTES = [
  ["#3a0d12", "#e5142e", "#ff6a3d"],
  ["#2a0c1f", "#c2185b", "#ff6a3d"],
  ["#1d0f0a", "#d9480f", "#ffb35c"],
  ["#120f1f", "#7f1d3a", "#e5142e"],
  ["#0f1418", "#b3122a", "#ff8a4c"],
];

/**
 * A cover image, or a generated title card when there isn't one. Fills its
 * parent, so the parent sets the aspect ratio.
 */
export function Cover({
  src,
  title,
  className = "",
}: {
  src?: string | null;
  title: string;
  className?: string;
}) {
  if (src) {
    return (
      <img
        src={src}
        alt=""
        loading="lazy"
        className={`absolute inset-0 h-full w-full object-cover ${className}`}
      />
    );
  }
  const h = hash(title);
  const [a, b, c] = PALETTES[h % PALETTES.length];
  const angle = 115 + (h % 50);
  return (
    <div
      className={`absolute inset-0 overflow-hidden ${className}`}
      style={{
        background: `radial-gradient(120% 90% at ${20 + (h % 60)}% 110%, ${c}cc, transparent 60%), linear-gradient(${angle}deg, ${a} 10%, ${b} 100%)`,
      }}
    >
      <FlameMark
        size={180}
        className="absolute -right-8 -bottom-10 opacity-20 mix-blend-screen"
      />
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage: "radial-gradient(rgb(255 255 255 / 0.35) 1px, transparent 1px)",
          backgroundSize: "14px 14px",
          maskImage: "linear-gradient(to top, transparent, black)",
        }}
      />
      <span className="font-display absolute inset-x-4 bottom-3 line-clamp-2 text-[clamp(1.1rem,4.5cqw,1.8rem)] leading-tight font-extrabold text-white drop-shadow-[0_2px_12px_rgb(0_0_0/0.5)]">
        {title}
      </span>
    </div>
  );
}
