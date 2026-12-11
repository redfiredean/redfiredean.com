"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { reorder, toggleVisible } from "@/app/admin/actions";
import { Cover } from "../Cover";
import { EyeIcon, EyeOffIcon, PencilIcon } from "../icons";
import { Stars } from "../Stars";
import { SortableList } from "./SortableList";

export type AdminRow = {
  id: number;
  title: string;
  subtitle?: string;
  rating?: number;
  visible: boolean;
  editHref: string;
  /** A real picture, or null for the generated title card. */
  image: string | null;
};

/**
 * Games, videos, reviews and challenges in the admin: drag a row (or its grip) to reorder,
 * tap Showing/Hidden to put it on or off the site, tap the row to edit it.
 */
export function AdminList({ kind, rows }: { kind: "games" | "videos" | "reviews" | "challenges"; rows: AdminRow[] }) {
  return (
    <SortableList
      items={rows}
      getKey={(r) => String(r.id)}
      getLabel={(r) => r.title}
      label={`${kind} in the order they show on your site`}
      onMove={(keys) => reorder(kind, keys.map(Number))}
      renderItem={(r, handle) => (
        <div className={`rf-card flex flex-col gap-3 p-3 sm:flex-row sm:items-center ${r.visible ? "" : "[&>*:not(:last-child)]:opacity-55"}`}>
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {handle}
            <Link href={r.editHref} draggable={false} className="flex min-w-0 flex-1 items-center gap-3.5">
              <div className="relative aspect-[16/10] w-24 shrink-0 overflow-hidden rounded-btn [container-type:inline-size] sm:w-28">
                {kind === "videos" && r.image ? (
                  <img src={r.image} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <Cover src={r.image} title={r.title} />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-fg truncate text-[15px] font-semibold">{r.title}</p>
                {r.rating != null ? (
                  <div className="mt-1">
                    <Stars rating={r.rating} size={14} />
                  </div>
                ) : r.subtitle ? (
                  <p className="text-fg-muted mt-0.5 text-[12.5px]">{r.subtitle}</p>
                ) : null}
              </div>
            </Link>
          </div>
          <div className="flex items-center gap-2 max-sm:pl-[52px]">
            <form action={toggleVisible.bind(null, kind, r.id)} className="flex-1 sm:flex-none">
              <button
                type="submit"
                className={`rf-btn h-11 w-full min-w-[7.5rem] px-4 text-[13px] ${
                  r.visible
                    ? "text-success border-[color-mix(in_oklab,var(--success)_40%,transparent)] bg-[color-mix(in_oklab,var(--success)_10%,transparent)]"
                    : "rf-btn-secondary text-fg-muted"
                }`}
              >
                {r.visible ? <EyeIcon /> : <EyeOffIcon />}
                {r.visible ? "Showing" : "Hidden"}
              </button>
            </form>
            <Link href={r.editHref} draggable={false} className="rf-btn rf-btn-primary h-11 px-4 text-[13px]" aria-label={`Edit ${r.title}`}>
              <PencilIcon /> <span className="max-sm:hidden">Edit</span>
            </Link>
          </div>
        </div>
      )}
    />
  );
}
