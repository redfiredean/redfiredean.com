/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { ReactNode } from "react";
import { move, toggleVisible } from "@/app/admin/actions";
import { DownIcon, EyeIcon, EyeOffIcon, PencilIcon, UpIcon } from "../icons";
import { RiseRow } from "./RiseRow";

type Kind = "games" | "videos" | "reviews";

/**
 * One row: picture, name, then big tap targets for show/hide, move up/down
 * and edit. Each button is its own tiny form, so it works before the page's
 * JavaScript has loaded.
 */
export function ListRow({
  kind,
  id,
  i,
  visible,
  title,
  subtitle,
  thumb,
  editHref,
  first,
  last,
}: {
  kind: Kind;
  id: number;
  i: number;
  visible: boolean;
  title: string;
  subtitle?: ReactNode;
  thumb: ReactNode;
  editHref: string;
  first: boolean;
  last: boolean;
}) {
  return (
    <RiseRow i={i} dim={!visible}>
      <Link href={editHref} className="flex min-w-0 flex-1 items-center gap-3.5">
        <div className="relative aspect-[16/10] w-24 shrink-0 overflow-hidden rounded-btn [container-type:inline-size] sm:w-28">
          {thumb}
        </div>
        <div className="min-w-0">
          <p className="text-fg truncate text-[15px] font-semibold">{title}</p>
          {subtitle && <div className="text-fg-muted mt-0.5 text-[12.5px]">{subtitle}</div>}
        </div>
      </Link>
      <div className="flex items-center gap-2">
        <form action={toggleVisible.bind(null, kind, id)} className="flex-1 sm:flex-none">
          <button
            type="submit"
            className={`rf-btn h-11 w-full min-w-[7.5rem] px-4 text-[13px] ${
              visible ? "border-[color-mix(in_oklab,var(--success)_40%,transparent)] text-success bg-[color-mix(in_oklab,var(--success)_10%,transparent)]" : "rf-btn-secondary text-fg-muted"
            }`}
          >
            {visible ? <EyeIcon /> : <EyeOffIcon />}
            {visible ? "Showing" : "Hidden"}
          </button>
        </form>
        <form action={move.bind(null, kind, id, "up")}>
          <button type="submit" className="rf-btn rf-btn-secondary size-11 px-0" disabled={first} aria-label="Move up">
            <UpIcon />
          </button>
        </form>
        <form action={move.bind(null, kind, id, "down")}>
          <button type="submit" className="rf-btn rf-btn-secondary size-11 px-0" disabled={last} aria-label="Move down">
            <DownIcon />
          </button>
        </form>
        <Link href={editHref} className="rf-btn rf-btn-primary h-11 px-4 text-[13px]" aria-label="Edit">
          <PencilIcon /> <span className="max-sm:hidden">Edit</span>
        </Link>
      </div>
    </RiseRow>
  );
}

export function Thumb({ src }: { src: string }) {
  return <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" />;
}
