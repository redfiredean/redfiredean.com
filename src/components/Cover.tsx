/* eslint-disable @next/next/no-img-element */
import { FlameMark } from "./icons";

function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h);
}

/**
 * A cover image, or a generated title card on the brand gradient when there
 * isn't one. Fills its parent; the parent sets the aspect ratio and needs
 * `[container-type:inline-size]` for the title to scale.
 */
export function Cover({ src, title, className = "" }: { src?: string | null; title: string; className?: string }) {
  if (src) {
    return <img src={src} alt="" loading="lazy" className={`rf-zoom absolute inset-0 h-full w-full object-cover ${className}`} />;
  }
  const h = hash(title);
  const angle = 120 + (h % 40);
  return (
    <div className={`rf-zoom absolute inset-0 overflow-hidden ${className}`}>
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(110% 90% at ${15 + (h % 70)}% 115%, color-mix(in oklab, var(--brand-from) 70%, transparent), transparent 62%), linear-gradient(${angle}deg, var(--bg-deep) 8%, color-mix(in oklab, var(--brand-to) 75%, var(--bg-deep)) 100%)`,
        }}
      />
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage: "radial-gradient(rgb(255 255 255 / 0.4) 0.7px, transparent 0.7px)",
          backgroundSize: "9.375px 9.375px",
          maskImage: "linear-gradient(to top, transparent 10%, black)",
        }}
      />
      <FlameMark size={170} mono className="absolute -right-8 -bottom-8 opacity-[0.14]" />
      <span className="absolute inset-x-5 bottom-4 line-clamp-2 text-[clamp(1.1rem,5cqw,2rem)] leading-[1.05] font-extrabold tracking-[-0.03em] text-white">
        {title}
      </span>
    </div>
  );
}
