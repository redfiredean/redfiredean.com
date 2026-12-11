import Link from "next/link";
import type { Route } from "next";
import type { ReactNode } from "react";
import { logout } from "@/app/admin/actions";
import { SITE } from "@/lib/sites";
import { ArrowLeft, ExternalIcon, FlameMark } from "../icons";

/* The phone bar's ground, `--glass-bar` (95% opaque), WITHOUT its backdrop blur:
   the smoke animates underneath, and a blur over it would be recomputed every
   frame. ScreenSpace never puts a blurred bar over the smoke either. */
const GLASS = "bg-[var(--glass-bar)]";

export function AdminHeader() {
  return (
    <header className={`border-sep sticky top-0 z-[var(--z-rail)] border-b pt-[env(safe-area-inset-top)] ${GLASS}`}>
      <div className="mx-auto flex h-16 max-w-[860px] items-center justify-between gap-3 px-8 max-md:px-4">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-[9px] bg-[image:var(--grad-brand)] shadow-glow">
            <FlameMark size={19} mono />
          </span>
          <span className="text-fg text-[15px] font-bold tracking-[-0.01em]">
            {SITE.first} <span className="text-fg-muted font-semibold">Admin</span>
          </span>
        </Link>
        <div className="flex items-center gap-1">
          <a href="/" target="_blank" className="rf-btn rf-btn-ghost rf-btn-md px-3">
            <ExternalIcon /> <span className="max-sm:hidden">View site</span>
          </a>
          <form action={logout}>
            <button type="submit" className="rf-btn rf-btn-ghost rf-btn-md px-3">
              Log out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}

/* PageFrame's header (screenspace-admin): gradient eyebrow over a 38px title,
   both riding the `menu-in` entrance. */
export function AdminTitle({
  title,
  eyebrow = SITE.first,
  back,
  description,
  children,
}: {
  title: string;
  eyebrow?: string;
  back?: { href: Route; label: string };
  description?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="mb-[26px] animate-[menu-in_0.28s_var(--ease-rise)_backwards] motion-reduce:animate-none">
      {back && (
        <Link href={back.href} className="rf-btn rf-btn-ghost rf-btn-md -ml-4 mb-3">
          <ArrowLeft /> {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <p className="rf-eyebrow">{eyebrow}</p>
          <h1 className="text-fg text-[38px] leading-[1.1] font-bold tracking-[-0.02em] text-balance max-md:text-[30px]">
            {title}
          </h1>
          {description ? <p className="text-fg-muted max-w-[46rem] text-sm leading-[1.6] text-pretty">{description}</p> : null}
        </div>
        {children ? <div className="flex flex-none items-center gap-2.5">{children}</div> : null}
      </div>
    </header>
  );
}

/** The body under a title, on PageFrame's 60ms-later entrance. */
export function AdminBody({ children }: { children: ReactNode }) {
  return <div className="min-w-0 animate-[menu-in_0.28s_var(--ease-rise)_60ms_backwards] motion-reduce:animate-none">{children}</div>;
}
