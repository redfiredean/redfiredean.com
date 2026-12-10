"use client";

import { Fragment, useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";

/**
 * The keynote's entrance trigger: adds `is-on` the first time a quarter of the
 * section is on screen, then lets go. One-way on purpose; a section that
 * re-animates every time it scrolls back past is noise, not motion.
 *
 * `items`: for a grid of cards. Each `.st-item` gets `is-on` itself as it
 * comes into view, cascading with whichever others arrive alongside it. A
 * fraction of a whole grid can't be the trigger: on a phone, a tall grid's
 * 10% sits below the fold and nothing would show until you scrolled.
 */
export function Stage({
  as: Tag = "section",
  className = "",
  children,
  threshold = 0.25,
  items = false,
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  threshold?: number;
  items?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (items) {
      const io = new IntersectionObserver(
        (entries) => {
          let n = 0;
          for (const en of entries) {
            if (!en.isIntersecting) continue;
            const item = en.target as HTMLElement;
            item.style.setProperty("--i", String(n++));
            item.classList.add("is-on");
            io.unobserve(item);
          }
        },
        { threshold: 0.15 },
      );
      el.querySelectorAll(".st-item").forEach((item) => io.observe(item));
      return () => io.disconnect();
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (!en.isIntersecting) continue;
          en.target.classList.add("is-on");
          io.unobserve(en.target);
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, items]);
  return (
    <Tag ref={ref} className={`rf-stage ${className}`}>
      {children}
    </Tag>
  );
}

/** Splits a line into the keynote's `.w` spans, each carrying its index. */
export function Words({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="w" style={{ "--wi": i } as CSSProperties}>
            {w}
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}
