"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Suspense, useEffect, useState } from "react";
import { spring, springSoft } from "@/lib/motion";
import { CloseIcon, FlameMark, MenuIcon, YouTubeIcon } from "./icons";

const NAV = [
  { href: "/games", label: "Games" },
  { href: "/content", label: "Content" },
  { href: "/reviews", label: "Reviews" },
  { href: "/about", label: "About" },
] as const;

/* The phone bar's glass (screenspace-admin `phone-bar.tsx`), used at every width. */
/* The phone bar's ground, `--glass-bar` (95% opaque), WITHOUT its backdrop blur:
   the smoke animates underneath, and a blur over it would be recomputed every
   frame. ScreenSpace never puts a blurred bar over the smoke either. */
const GLASS = "bg-[var(--glass-bar)]";

export function Wordmark() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="grid size-8 place-items-center rounded-[9px] bg-[image:var(--grad-brand)] shadow-glow">
        <FlameMark size={19} mono />
      </span>
      <span className="font-display text-[15px] leading-none font-bold tracking-[-0.01em] text-fg">
        Red Fire <span className="text-fg-muted font-semibold">Dean</span>
      </span>
    </span>
  );
}

type LinksProps = { variant: "bar" | "sheet"; onNav?: () => void };

function NavLinks({ pathname, variant, onNav }: LinksProps & { pathname: string | null }) {
  const active = (href: string) => !!pathname && (pathname === href || pathname.startsWith(`${href}/`));
  return NAV.map((n, i) =>
    variant === "bar" ? (
      <Link
        key={n.href}
        href={n.href}
        className={`relative rounded-pill px-3.5 py-2 text-[13px] font-semibold tracking-[0.02em] transition-colors duration-150 ${
          active(n.href) ? "text-fg" : "text-fg-muted hover:text-fg"
        }`}
      >
        {active(n.href) && (
          <motion.span
            layoutId="nav-pill"
            transition={spring}
            className="absolute inset-0 -z-10 rounded-pill bg-wash-3"
          />
        )}
        {n.label}
      </Link>
    ) : (
      <motion.div
        key={n.href}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...springSoft, delay: 0.05 + i * 0.05 }}
      >
        <Link
          href={n.href}
          onClick={onNav}
          className={`block rounded-card px-2 py-3 text-[34px] leading-tight font-extrabold tracking-[-0.03em] ${
            active(n.href) ? "text-accent" : "text-fg"
          }`}
        >
          {n.label}
        </Link>
      </motion.div>
    ),
  );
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
    <header className={`border-sep sticky top-0 z-[var(--z-rail)] border-b pt-[env(safe-area-inset-top)] ${GLASS}`}>
      <div className="mx-auto flex h-16 max-w-[1100px] items-center justify-between gap-4 px-8 max-md:px-4">
        <Link href="/" aria-label="Red Fire Dean home" onClick={() => setOpen(false)}>
          <Wordmark />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <Links variant="bar" />
          <a href={youtube} target="_blank" rel="noreferrer" className="rf-btn rf-btn-primary rf-btn-md ml-3">
            <YouTubeIcon /> Subscribe
          </a>
        </nav>

        <button
          type="button"
          className="rf-btn rf-btn-ghost -mr-2 size-11 px-0 md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
            className={`fixed inset-x-0 top-[calc(4rem+env(safe-area-inset-top))] bottom-0 z-[var(--z-rail)] md:hidden ${GLASS}`}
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
