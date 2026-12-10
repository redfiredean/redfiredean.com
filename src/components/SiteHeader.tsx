"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CloseIcon, FlameMark, MenuIcon, YouTubeIcon } from "./icons";

const NAV = [
  { href: "/games", label: "Games" },
  { href: "/content", label: "Content" },
  { href: "/reviews", label: "Reviews" },
  { href: "/about", label: "About" },
] as const;

export function Wordmark() {
  return (
    <span className="flex items-center gap-2">
      <FlameMark size={28} />
      <span className="font-display text-[1.05rem] leading-none font-extrabold tracking-tight">
        RED FIRE <span className="text-fire">DEAN</span>
      </span>
    </span>
  );
}

type LinksProps = { variant: "bar" | "sheet"; onNav?: () => void };

function NavLinks({ pathname, variant, onNav }: LinksProps & { pathname: string | null }) {
  const active = (href: string) => !!pathname && (pathname === href || pathname.startsWith(`${href}/`));
  return NAV.map((n) =>
    variant === "bar" ? (
      <Link
        key={n.href}
        href={n.href}
        className={`rounded-btn px-3.5 py-2 text-[0.95rem] font-medium transition ${
          active(n.href) ? "bg-wash-3 text-text" : "text-text-muted hover:text-text"
        }`}
      >
        {n.label}
      </Link>
    ) : (
      <Link
        key={n.href}
        href={n.href}
        onClick={onNav}
        className={`font-display rounded-card px-4 py-4 text-3xl font-extrabold ${
          active(n.href) ? "text-fire" : "text-text"
        }`}
      >
        {n.label}
      </Link>
    ),
  );
}

/** Reads the URL, so it streams in; the fallback is the same links, unhighlighted. */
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

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b-[0.5px] border-edge bg-[color-mix(in_oklab,var(--bg-deep)_78%,transparent)] backdrop-blur-xl pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" aria-label="Red Fire Dean home" onClick={() => setOpen(false)}>
          <Wordmark />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <Links variant="bar" />
          <a href={youtube} target="_blank" rel="noreferrer" className="btn btn-primary ml-3 min-h-10 px-4 text-sm">
            <YouTubeIcon size={18} /> Subscribe
          </a>
        </nav>

        <button
          type="button"
          className="btn btn-ghost -mr-3 px-3 md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <CloseIcon size={24} /> : <MenuIcon size={24} />}
        </button>
      </div>

      {open && (
        <div className="fixed inset-x-0 top-[calc(4rem+env(safe-area-inset-top))] bottom-0 z-40 bg-bg-deep/97 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-1 px-5 pt-6">
            <Links variant="sheet" onNav={() => setOpen(false)} />
            <a href={youtube} target="_blank" rel="noreferrer" className="btn btn-primary mt-6 min-h-14 text-lg">
              <YouTubeIcon size={22} /> Subscribe on YouTube
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
