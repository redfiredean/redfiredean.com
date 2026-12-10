import Link from "next/link";
import type { ReactNode } from "react";

/** "Red Fire" eyebrow over the section name, per the site's title system. */
export function PageHeader({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children?: ReactNode;
}) {
  return (
    <header className="mx-auto max-w-6xl px-5 pt-12 pb-8 sm:px-8 sm:pt-20 sm:pb-12">
      <p className="eyebrow">Red Fire</p>
      <h1 className="font-display mt-2 text-5xl font-extrabold sm:text-7xl">{title}</h1>
      {intro && (
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-text-dim sm:text-xl">{intro}</p>
      )}
      {children}
    </header>
  );
}

export function SectionHeading({
  title,
  href,
  linkLabel,
}: {
  title: string;
  href?: "/games" | "/content" | "/reviews";
  linkLabel?: string;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <p className="eyebrow">Red Fire</p>
        <h2 className="font-display mt-1 text-3xl font-extrabold sm:text-4xl">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="btn btn-ghost -mr-3 text-sm">
          {linkLabel ?? "See all"} →
        </Link>
      )}
    </div>
  );
}
