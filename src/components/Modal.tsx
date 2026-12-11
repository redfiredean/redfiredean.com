"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { rise } from "@/lib/motion";
import { setOverlayOpen } from "@/lib/overlay";
import { ChallengeIcon, ChevronLeft, ChevronRight, CloseIcon, ContentIcon, GamesIcon, ReviewsIcon } from "./icons";
import { ShareButton } from "./ShareButton";

/*
 * A game, video or review opened over the page it was clicked on. Its URL is
 * the item's own page, so a refresh or a shared link opens the full page.
 *
 * Two halves. `ModalFrame` (the scrim, the panel, the open and close motion)
 * sits in each kind's layout, so it stays mounted while next/previous swap the
 * page inside it: the panel never blinks. `ModalToolbar` and `ModalBody` come
 * from the page and change with the item. Close plays the exit, then goes
 * back; next/previous replace the history entry, so one Back always returns
 * to where the visitor started.
 */

export type Neighbour = { href: string; title: string } | null;

type Ctx = { close: () => void; go: (href: string, dir: 1 | -1) => void; dir: 0 | 1 | -1 };
const ModalCtx = createContext<Ctx | null>(null);
const useModal = () => use(ModalCtx)!;

const EXIT_MS = 220;

const scrim: Variants = {
  hidden: { opacity: 0, transition: { duration: EXIT_MS / 1000 } },
  visible: { opacity: 1, transition: { duration: 0.25 } },
};
const panel: Variants = {
  hidden: { opacity: 0, y: 40, scale: 0.96, transition: { duration: EXIT_MS / 1000, ease: [0.4, 0, 1, 1] } },
  visible: { opacity: 1, y: 0, scale: 1, transition: rise },
};

export function ModalFrame({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [closing, setClosing] = useState(false);
  // 0 until the first next/previous: the first item arrives with the panel.
  const [dir, setDir] = useState<0 | 1 | -1>(0);

  useEffect(() => {
    setOverlayOpen(true);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    box.current?.focus({ preventScroll: true });
    return () => {
      setOverlayOpen(false);
      document.body.style.overflow = overflow;
      // Next keeps a closed modal alive but hidden; if Forward brings it
      // back, it must come back open.
      setClosing(false);
    };
  }, []);

  // A new item starts at the top.
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [pathname]);

  const close = useCallback(() => {
    if (closing) return;
    if (reduce) return router.back();
    setClosing(true);
    setTimeout(() => router.back(), EXIT_MS);
  }, [closing, reduce, router]);

  const go = useCallback(
    (href: string, d: 1 | -1) => {
      setDir(d);
      router.replace(href, { scroll: false });
    },
    [router],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  const state = closing ? "hidden" : "visible";

  return (
    <ModalCtx value={{ close, go, dir }}>
      <div className={`fixed inset-0 z-[var(--z-dialog)] ${closing ? "pointer-events-none" : ""}`}>
        <motion.div
          aria-hidden
          variants={scrim}
          initial={reduce ? false : "hidden"}
          animate={state}
          className="absolute inset-0 bg-[var(--scrim)] backdrop-blur-md"
        />
        {/* The panel sits centred and never runs off the screen: it's at most
            the viewport's height (less a margin), and scrolls inside. On a
            phone it fills the screen. */}
        <div
          className="absolute inset-0 flex items-center justify-center p-6 max-md:p-0 md:p-10"
          onClick={(e) => e.target === e.currentTarget && close()}
        >
          <motion.div
            ref={box}
            role="dialog"
            aria-modal="true"
            tabIndex={-1}
            variants={panel}
            initial={reduce ? false : "hidden"}
            animate={state}
            className="rf-card relative flex max-h-full w-full max-w-[1100px] flex-col overflow-hidden bg-[var(--bg-deep)] shadow-card outline-none max-md:h-full max-md:rounded-none max-md:border-0"
          >
            <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              {children}
            </div>
          </motion.div>
        </div>
      </div>
    </ModalCtx>
  );
}

const KINDS = {
  games: { noun: "Game", Icon: GamesIcon },
  content: { noun: "Video", Icon: ContentIcon },
  reviews: { noun: "Review", Icon: ReviewsIcon },
  challenges: { noun: "Trick shot", Icon: ChallengeIcon },
} as const;

const ICON_BTN = "rf-btn rf-btn-ghost rf-btn-md size-10 px-0 disabled:pointer-events-none disabled:opacity-30";

export function ModalToolbar({
  kind,
  title,
  path,
  prev = null,
  next = null,
  index,
  total,
}: {
  kind: keyof typeof KINDS;
  title: string;
  path: string;
  prev?: Neighbour;
  next?: Neighbour;
  index?: number;
  total?: number;
}) {
  const router = useRouter();
  const { close, go } = useModal();
  const { noun, Icon } = KINDS[kind];

  useEffect(() => {
    if (prev) router.prefetch(prev.href);
    if (next) router.prefetch(next.href);
  }, [router, prev, next]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, select")) return;
      if (e.key === "ArrowLeft" && prev) go(prev.href, -1);
      else if (e.key === "ArrowRight" && next) go(next.href, 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, prev, next]);

  return (
    <div className="border-sep sticky top-0 z-10 flex items-center gap-2 border-b px-4 py-2.5 pt-[max(0.625rem,env(safe-area-inset-top))]">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[color-mix(in_oklab,var(--bg-deep)_80%,transparent)] backdrop-blur-xl" />
      <p className="text-fg-muted flex min-w-0 flex-1 items-center gap-2 text-[13px] font-semibold [--icon-accent-o:1] [--icon-accent:var(--accent)]">
        <Icon size={18} className="shrink-0" />
        <span className="truncate">
          {noun}
          {index !== undefined && total !== undefined && total > 1 && (
            <span className="text-fg-faint font-medium">
              {" "}
              {index + 1} of {total}
            </span>
          )}
        </span>
      </p>
      <button
        type="button"
        className={ICON_BTN}
        disabled={!prev}
        aria-label={prev ? `Previous: ${prev.title}` : "Previous"}
        title={prev?.title}
        onClick={() => prev && go(prev.href, -1)}
      >
        <ChevronLeft size={20} />
      </button>
      <button
        type="button"
        className={ICON_BTN}
        disabled={!next}
        aria-label={next ? `Next: ${next.title}` : "Next"}
        title={next?.title}
        onClick={() => next && go(next.href, 1)}
      >
        <ChevronRight size={20} />
      </button>
      <ShareButton path={path} title={title} compact className={ICON_BTN} />
      <span className="bg-sep mx-1 h-5 w-px" aria-hidden />
      <button type="button" className={ICON_BTN} aria-label="Close" onClick={close}>
        <CloseIcon size={20} />
      </button>
    </div>
  );
}

/** The item itself. Next/previous slide it in from the side it came from;
 *  each item is its own page, so a swap mounts a fresh one. */
export function ModalBody({ children }: { children: ReactNode }) {
  const { dir } = useModal();
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce || dir === 0 ? false : { opacity: 0, x: dir * 40 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** What the panel shows for the moment a not-yet-built item is on its way. */
export function ModalSkeleton() {
  return (
    <div className="animate-pulse p-8 max-md:p-4" aria-busy="true" aria-label="Loading">
      <div className="bg-wash-3 h-10 w-2/3 rounded-btn" />
      <div className="rf-card mt-6 aspect-[4/3] max-w-[680px]" />
    </div>
  );
}
