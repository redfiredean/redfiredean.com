import Link from "next/link";
import type { ReactNode } from "react";
import { SITE } from "@/lib/sites";
import { SECTION_ICONS } from "./icons";
import { Stage, Words } from "./Stage";

type Section = keyof typeof SECTION_ICONS;

/** The section's icon beside the "Red Fire" / "Blue Fire" eyebrow. */
function Eyebrow({ section }: { section?: Section }) {
  const Icon = section ? SECTION_ICONS[section] : null;
  return (
    <p className="st-eyebrow flex items-center gap-2 [--icon-accent-o:1] [--icon-accent:var(--accent)]">
      {Icon && <Icon size={18} className="text-fg-muted" />}
      <span className="rf-eyebrow">{SITE.first}</span>
    </p>
  );
}

/** The site's eyebrow over the section name, staged like a keynote chapter. */
export function PageHeader({
  title,
  intro,
  section,
  width = "max-w-[1100px]",
  children,
}: {
  title: string;
  intro?: string;
  section?: Section;
  /** The column's max width; a reading page (Privacy) narrows it. */
  width?: string;
  children?: ReactNode;
}) {
  return (
    <Stage as="header" className={`mx-auto ${width} px-8 pt-20 pb-12 max-md:px-4 max-md:pt-12 max-md:pb-8`}>
      <Eyebrow section={section} />
      <h1 className="rf-display text-fg mt-3">
        <Words text={title} />
      </h1>
      {intro && <p className="st-sub text-fg-dim mt-5 max-w-[44ch] text-base leading-relaxed text-pretty">{intro}</p>}
      {children && <div className="st-dock mt-7 flex flex-wrap gap-3">{children}</div>}
    </Stage>
  );
}

export function SectionHeading({
  title,
  href,
  linkLabel,
}: {
  title: string;
  href?: Exclude<Section, "/about">;
  linkLabel?: string;
}) {
  return (
    <div className="mb-7 flex items-end justify-between gap-4">
      <div>
        <Eyebrow section={href} />
        <h2 className="text-fg mt-2 text-[38px] leading-[1.1] font-bold tracking-[-0.02em] max-md:text-[30px]">
          <Words text={title} />
        </h2>
      </div>
      {href && (
        <Link href={href} className="st-sub group text-accent inline-flex items-center gap-1.5 text-[13px] font-semibold tracking-[0.02em]">
          {linkLabel ?? "See all"}
          <span className="transition-[translate] duration-200 ease-spring group-hover:translate-x-[3px]">→</span>
        </Link>
      )}
    </div>
  );
}
