/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { ReactNode } from "react";
import { move, toggleVisible } from "@/app/admin/actions";
import { DownIcon, EyeIcon, EyeOffIcon, PencilIcon, UpIcon } from "../icons";

type Kind = "games" | "videos" | "reviews";

/**
 * One row in an admin list: picture, name, and big tap targets for
 * show/hide, move up/down and edit. Each button is its own tiny form, so it
 * works even before the page's JavaScript has loaded.
 */
export function ListRow({
  kind,
  id,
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
  visible: boolean;
  title: string;
  subtitle?: ReactNode;
  thumb: ReactNode;
  editHref: string;
  first: boolean;
  last: boolean;
}) {
  return (
    <li className={`card flex flex-col gap-3 p-3 sm:flex-row sm:items-center ${visible ? "" : "opacity-60"}`}>
      <Link href={editHref} className="flex min-w-0 flex-1 items-center gap-3">
        <div className="relative aspect-[16/10] w-24 shrink-0 overflow-hidden rounded-btn sm:w-28 [container-type:inline-size]">
          {thumb}
        </div>
        <div className="min-w-0">
          <p className="font-display truncate text-lg font-bold">{title}</p>
          {subtitle && <div className="mt-0.5 text-sm text-text-muted">{subtitle}</div>}
        </div>
      </Link>
      <div className="flex items-center gap-2">
        <form action={toggleVisible.bind(null, kind, id)} className="flex-1 sm:flex-none">
          <button
            type="submit"
            className={`btn w-full min-w-28 ${visible ? "btn-secondary text-success" : "btn-secondary text-text-muted"}`}
          >
            {visible ? <EyeIcon size={18} /> : <EyeOffIcon size={18} />}
            {visible ? "Showing" : "Hidden"}
          </button>
        </form>
        <form action={move.bind(null, kind, id, "up")}>
          <button type="submit" className="btn btn-secondary size-11 px-0" disabled={first} aria-label="Move up">
            <UpIcon size={20} />
          </button>
        </form>
        <form action={move.bind(null, kind, id, "down")}>
          <button type="submit" className="btn btn-secondary size-11 px-0" disabled={last} aria-label="Move down">
            <DownIcon size={20} />
          </button>
        </form>
        <Link href={editHref} className="btn btn-primary px-4" aria-label="Edit">
          <PencilIcon size={18} /> <span className="hidden sm:inline">Edit</span>
        </Link>
      </div>
    </li>
  );
}

export function Thumb({ src }: { src: string }) {
  return <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" />;
}
