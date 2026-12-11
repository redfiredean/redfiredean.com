import type { SVGProps } from "react";
import {
  FLAME_ASPECT,
  FLAME_BASE,
  FLAME_INNER_BASE,
  FLAME_INNER_PATH,
  FLAME_INNER_TOP,
  FLAME_PATH,
  FLAME_TOP,
  FLAME_VIEWBOX,
} from "@/lib/flame";

type P = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 20, ...rest }: P): SVGProps<SVGSVGElement> {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    ...rest,
  };
}

/** The flame logo. `size` is its width. `mono` paints it white with brand-coloured
 *  tongues, for anywhere it sits on red (the brand tile, the cover cards). */
export function FlameMark({ size = 28, mono = false, ...rest }: P & { mono?: boolean }) {
  return (
    <svg width={size} height={Math.round(size / FLAME_ASPECT)} viewBox={FLAME_VIEWBOX} aria-hidden {...rest}>
      {!mono && (
        <defs>
          <linearGradient id="rf-flame" x1="0.3" y1="0" x2="0.65" y2="1">
            <stop offset="0" stopColor={FLAME_TOP} />
            <stop offset="1" stopColor={FLAME_BASE} />
          </linearGradient>
          <linearGradient id="rf-flame-inner" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={FLAME_INNER_TOP} />
            <stop offset="1" stopColor={FLAME_INNER_BASE} />
          </linearGradient>
        </defs>
      )}
      <path fill={mono ? "#fff" : "url(#rf-flame)"} fillRule="evenodd" d={FLAME_PATH} />
      <path
        fill={mono ? "var(--brand-to)" : "url(#rf-flame-inner)"}
        opacity={mono ? 0.7 : 1}
        d={FLAME_INNER_PATH}
      />
    </svg>
  );
}

export const PlayIcon = (p: P) => (
  <svg {...base(p)} fill="currentColor" stroke="none">
    <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" />
  </svg>
);
export const ArrowRight = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
export const ArrowLeft = (p: P) => (
  <svg {...base(p)}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);
export const ExternalIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
);
export const ExpandIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </svg>
);
export const MenuIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);
export const CloseIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
export const StarIcon = ({ filled = true, ...p }: P & { filled?: boolean }) => (
  <svg {...base(p)} fill={filled ? "currentColor" : "none"} strokeWidth={1.6}>
    <path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" />
  </svg>
);
export const EyeIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
export const EyeOffIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M3 3l18 18M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6A17.4 17.4 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </svg>
);
export const UpIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 19V5M6 11l6-6 6 6" />
  </svg>
);
export const DownIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 5v14M6 13l6 6 6-6" />
  </svg>
);
export const PencilIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z" />
  </svg>
);
export const PlusIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const RefreshIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M20 11a8 8 0 0 0-14.6-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.6 4.5L20 16M20 20v-4h-4" />
  </svg>
);
export const ImageIcon = (p: P) => (
  <svg {...base(p)}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="9" cy="10" r="2" />
    <path d="M21 16l-5-5-9 9" />
  </svg>
);
export const TrashIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
  </svg>
);
export const YouTubeIcon = ({ size = 20, ...rest }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden {...rest}>
    <path
      fill="currentColor"
      d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9l5.8 3.1-5.8 3.1z"
    />
  </svg>
);
export const GitHubIcon = ({ size = 20, ...rest }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden {...rest}>
    <path
      fill="currentColor"
      d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.9 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5z"
    />
  </svg>
);
export const GripIcon = (p: P) => (
  <svg {...base(p)} fill="currentColor" stroke="none">
    <circle cx="9" cy="6" r="1.6" />
    <circle cx="15" cy="6" r="1.6" />
    <circle cx="9" cy="12" r="1.6" />
    <circle cx="15" cy="12" r="1.6" />
    <circle cx="9" cy="18" r="1.6" />
    <circle cx="15" cy="18" r="1.6" />
  </svg>
);

/* Section icons for Games, Content, Reviews and About: a line drawing plus one
   solid detail. The detail is `--icon-accent` (red where the nav sets it on
   hover and on the active page), and a dimmed currentColor everywhere else. */
const ACCENT = { fill: "var(--icon-accent, currentColor)", opacity: "var(--icon-accent-o, 0.45)" } as const;

export const GamesIcon = (p: P) => (
  <svg {...base(p)} strokeWidth={1.8}>
    <path d="M7.5 7h9a5 5 0 0 1 4.9 6l-.8 4a2.6 2.6 0 0 1-4.5 1.2L14.5 16h-5l-1.6 2.2a2.6 2.6 0 0 1-4.5-1.2l-.8-4A5 5 0 0 1 7.5 7z" />
    <path d="M8 10v3.4M6.3 11.7h3.4" />
    <circle cx="15.6" cy="10.6" r="1.25" stroke="none" style={ACCENT} />
    <circle cx="17.6" cy="13" r="1.25" stroke="none" style={ACCENT} />
  </svg>
);
export const ContentIcon = (p: P) => (
  <svg {...base(p)} strokeWidth={1.8}>
    <rect x="2.8" y="5" width="18.4" height="13.4" rx="3.4" />
    <path d="M8.5 21h7" />
    <path d="M10.4 9.2v5l4.2-2.5z" stroke="none" style={ACCENT} />
  </svg>
);
export const ReviewsIcon = (p: P) => (
  <svg {...base(p)} strokeWidth={1.8}>
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v9a2.5 2.5 0 0 1-2.5 2.5H11l-4.6 3.6V17A2.5 2.5 0 0 1 4 14.5z" />
    <path
      d="M12 6.4l1.15 2.35 2.6.38-1.88 1.83.44 2.58L12 12.33l-2.31 1.21.44-2.58-1.88-1.83 2.6-.38z"
      stroke="none"
      style={ACCENT}
    />
  </svg>
);
/* A ball arcing over and dropping into a cup: the trick shot. */
export const ChallengeIcon = (p: P) => (
  <svg {...base(p)} strokeWidth={1.8}>
    <path d="M7.2 13.2h9.6l-1.3 6.6a1.4 1.4 0 0 1-1.4 1.2H9.9a1.4 1.4 0 0 1-1.4-1.2z" />
    <path d="M3.4 12.4C4.6 7 9.6 3.6 14.4 5.4" strokeDasharray="0.1 2.9" strokeWidth={2.2} />
    <circle cx="17.3" cy="8" r="2" stroke="none" style={ACCENT} />
  </svg>
);
export const AboutIcon = (p: P) => (
  <svg {...base(p)} strokeWidth={1.8}>
    <circle cx="12" cy="12" r="9.2" />
    <path d="M8.6 14.2a4.4 4.4 0 0 0 6.8 0" />
    <circle cx="9.2" cy="9.8" r="1.25" stroke="none" style={ACCENT} />
    <circle cx="14.8" cy="9.8" r="1.25" stroke="none" style={ACCENT} />
  </svg>
);
export const HeartIcon = (p: P) => (
  <svg {...base(p)} fill="currentColor" stroke="none">
    <path d="M12 20.5s-7.5-4.4-9.3-9.2C1.4 7.8 3.6 4.5 7 4.5c2 0 3.6 1.1 5 2.9 1.4-1.8 3-2.9 5-2.9 3.4 0 5.6 3.3 4.3 6.8-1.8 4.8-9.3 9.2-9.3 9.2z" />
  </svg>
);
export const ShareIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 3v12M7.5 7.5L12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
  </svg>
);
export const ChevronLeft = (p: P) => (
  <svg {...base(p)}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
);
export const ChevronRight = (p: P) => (
  <svg {...base(p)}>
    <path d="M9 5l7 7-7 7" />
  </svg>
);
export const CheckIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
/** The site's first flame mark, before Dean's logo: now the fire-sound
 *  button's "off" face, drawn as a line icon with its inner tongue filled. */
export const FlameIcon = ({ size = 20, ...rest }: P) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden {...rest}>
    <path
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinejoin="round"
      d="M16.6 2.2c.6 3.7-1.1 6-3.2 8.3-2.2 2.4-4.9 4.8-4.9 9.2C8.5 25.4 12 29.5 16.4 29.5c4.6 0 8.1-3.6 8.1-8.7 0-3.3-1.4-5.6-2.8-7.6-.3 1.8-1.1 3.2-2.5 4 .3-5.6-.6-11.1-2.6-15z"
    />
    <path
      fill="currentColor"
      opacity={0.55}
      d="M16.3 18.2c-1.8 1.7-3.1 3.2-3.1 5.4 0 2.2 1.5 3.9 3.3 3.9 1.9 0 3.3-1.6 3.3-3.7 0-1.7-.9-2.8-1.8-3.8-.2.9-.6 1.5-1.2 1.9.1-1.3-.1-2.6-.5-3.7z"
    />
  </svg>
);

/** Each section's icon, by its path. */
export const SECTION_ICONS = {
  "/games": GamesIcon,
  "/content": ContentIcon,
  "/reviews": ReviewsIcon,
  "/challenges": ChallengeIcon,
  "/about": AboutIcon,
} as const;
