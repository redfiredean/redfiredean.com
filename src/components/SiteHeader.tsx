"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { spring, springSoft } from "@/lib/motion";
import { FireBand } from "./FireBand";
import { MusicButton } from "./MusicButton";
import { AboutIcon, CloseIcon, ContentIcon, FlameMark, GamesIcon, MenuIcon, ReviewsIcon, YouTubeIcon } from "./icons";

export const NAV = [
  { href: "/games", label: "Games", Icon: GamesIcon },
  { href: "/content", label: "Content", Icon: ContentIcon },
  { href: "/reviews", label: "Reviews", Icon: ReviewsIcon },
  { href: "/about", label: "About", Icon: AboutIcon },
] as const;

/* The bar is frosted glass: see-through enough that the page scrolls visibly
   under it, blurred so text behind it never fights the links. The blur sits
   over the smoke, so it recomputes as the smoke moves, but only for this one
   64px strip. The phone menu sheet stays solid: a full-screen blur would cost
   that on every frame. */
/* A faint red tint in the glass: the brand red at 7% over the 62% ground. */
const GLASS =
  "bg-[color-mix(in_oklab,var(--brand-to)_7%,color-mix(in_oklab,var(--ground-solid)_62%,transparent))] backdrop-blur-xl backdrop-saturate-150";
const SHEET = "bg-[var(--ground-solid)]";

/* Lights the section icon's accent detail red. */
const ICON_ON = "[--icon-accent:var(--accent)] [--icon-accent-o:1]";
const ICON_HOVER = "hover:[--icon-accent:var(--accent)] hover:[--icon-accent-o:1]";

export function Wordmark() {
  return (
    <span className="rf-wordmark flex items-center gap-2.5">
      <FlameMark size={30} className="rf-flame" />
      <span className="font-display text-[16px] leading-none font-bold tracking-[-0.01em] text-fg">
        Red Fire <span className="rf-dean font-semibold">Dean</span>
      </span>
    </span>
  );
}

type LinksProps = { variant: "bar" | "sheet"; onNav?: () => void };

const isActive = (pathname: string | null, href: string) =>
  !!pathname && (pathname === href || pathname.startsWith(`${href}/`));

/**
 * The bar's links and the pill behind the current one. The pill is measured
 * inside the nav (offsetLeft / offsetWidth) and only ever animates x and
 * width. A shared-layout `layoutId` measured it against the page instead, so
 * after scrolling, the jump back to the top of the next page sent it sliding
 * up from where the old link had been.
 */
function BarLinks({ pathname }: { pathname: string | null }) {
  const refs = useRef(new Map<string, HTMLAnchorElement>());
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  const current = NAV.find((n) => isActive(pathname, n.href))?.href;

  useLayoutEffect(() => {
    const measure = () => {
      const el = current ? refs.current.get(current) : undefined;
      setPill(el ? { x: el.offsetLeft, w: el.offsetWidth } : null);
    };
    measure();
    // Fonts arriving can change the links' widths.
    void document.fonts?.ready.then(measure);
  }, [current]);

  return (
    <div className="relative isolate flex items-center gap-0.5">
      <motion.span
        aria-hidden
        className="absolute inset-y-0 left-0 -z-10 rounded-pill bg-wash-3"
        initial={false}
        animate={pill ? { x: pill.x, width: pill.w, opacity: 1 } : { opacity: 0 }}
        transition={spring}
      />
      {NAV.map((n) => (
        <Link
          key={n.href}
          ref={(el) => {
            if (el) refs.current.set(n.href, el);
            else refs.current.delete(n.href);
          }}
          href={n.href}
          className={`rf-smoke-host flex items-center gap-2 rounded-pill px-3.5 py-2 text-[13px] font-semibold tracking-[0.02em] transition-colors duration-150 ${ICON_HOVER} ${
            n.href === current ? `text-fg ${ICON_ON}` : "text-fg-muted hover:text-fg"
          }`}
        >
          <n.Icon size={17} />
          {n.label}
        </Link>
      ))}
    </div>
  );
}

function NavLinks({ pathname, variant, onNav }: LinksProps & { pathname: string | null }) {
  const active = (href: string) => isActive(pathname, href);
  if (variant === "bar") return <BarLinks pathname={pathname} />;
  return NAV.map((n, i) => (
      <motion.div
        key={n.href}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...springSoft, delay: 0.05 + i * 0.05 }}
      >
        <Link
          href={n.href}
          onClick={onNav}
          className={`flex items-center gap-4 rounded-card px-2 py-3 text-[34px] leading-tight font-extrabold tracking-[-0.03em] ${
            active(n.href) ? `text-accent ${ICON_ON}` : "text-fg"
          }`}
        >
          <n.Icon size={30} className="shrink-0" />
          {n.label}
        </Link>
      </motion.div>
  ));
}

function LiveNavLinks(props: LinksProps) {
  return <NavLinks pathname={usePathname()} {...props} />;
}

function Links(props: LinksProps) {
  return (
    <Suspense fallback={<NavLinks pathname={null} {...props} />}>
      <LiveNavLinks {...props} />
    </Suspense>
  );
}

export function SiteHeader({ youtube }: { youtube: string }) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header className="border-sep sticky top-0 z-[var(--z-rail)] border-b pt-[env(safe-area-inset-top)]">
      {/* The glass is its own layer: a backdrop-filter on the header itself
          would make it the containing block for the fixed phone menu below. */}
      <div aria-hidden className={`absolute inset-0 -z-10 ${GLASS}`} />
      <FireBand />
      <div className="mx-auto grid h-16 max-w-[1240px] grid-cols-[1fr_auto] items-center gap-4 px-8 max-md:px-4 md:grid-cols-[1fr_auto_1fr]">
        <Link href="/" aria-label="Red Fire Dean home" onClick={() => setOpen(false)} className="w-fit">
          <Wordmark />
        </Link>

        <nav className="hidden items-center gap-0.5 md:flex">
          <Links variant="bar" />
        </nav>

        <div className="flex items-center justify-end gap-2 max-md:hidden">
          <MusicButton />
          <a href={youtube} target="_blank" rel="noreferrer" className="rf-btn rf-btn-primary rf-btn-md">
            <YouTubeIcon /> Subscribe
          </a>
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <MusicButton />
          <button
            type="button"
            className="rf-btn rf-btn-ghost -mr-2 size-11 px-0"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
            className={`fixed inset-x-0 top-[calc(4rem+env(safe-area-inset-top))] bottom-0 z-[var(--z-rail)] md:hidden ${SHEET}`}
          >
            <nav className="flex flex-col px-5 pt-6">
              <Links variant="sheet" onNav={() => setOpen(false)} />
              <motion.a
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...springSoft, delay: 0.28 }}
                href={youtube}
                target="_blank"
                rel="noreferrer"
                className="rf-btn rf-btn-primary mt-6"
              >
                <YouTubeIcon /> Subscribe on YouTube
              </motion.a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
