"use client";

import { Fragment, useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";

/**
 * The keynote's entrance trigger: adds `is-on` the first time a quarter of the
 * section is on screen, then lets go. One-way on purpose; a section that
 * re-animates every time it scrolls back past is noise, not motion.
 */
export function Stage({
  as: Tag = "section",
  className = "",
  children,
  threshold = 0.25,
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  threshold?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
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
  }, [threshold]);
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
