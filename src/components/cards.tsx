import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { Game, Review, Video } from "@/db/schema";
import { excerpt, formatDate, youtubeThumb } from "@/lib/format";
import { Cover } from "./Cover";
import { PlayIcon } from "./icons";
import { Stage } from "./Stage";
import { Stars } from "./Stars";

const item = (i: number) => ({ "--i": i }) as CSSProperties;

/** A staged grid: its cards cascade in once it's on screen. */
export function CardGrid({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <Stage as="div" threshold={0.1} className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
      {children}
    </Stage>
  );
}

const CARD = "rf-card rf-card-link st-item group flex flex-col overflow-hidden";
const META = "text-fg-faint mt-auto pt-3 text-[10.5px] font-bold tracking-[0.12em] uppercase";

export function GameCard({ game, i = 0 }: { game: Game; i?: number }) {
  return (
    <Link href={`/games/${game.slug}`} className={CARD} style={item(i)}>
      <div className="relative aspect-[16/10] overflow-hidden [container-type:inline-size]">
        <Cover src={game.coverUrl} title={game.title} />
        <span className="absolute right-3 bottom-3 grid size-11 scale-90 place-items-center rounded-full bg-[image:var(--grad-press)] text-white opacity-0 shadow-glow transition-[opacity,scale] duration-300 ease-spring group-hover:scale-100 group-hover:opacity-100">
          <PlayIcon size={18} />
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex flex-wrap gap-1.5">
          {game.platforms.map((p) => (
            <span key={p} className="rf-chip">
              {p}
            </span>
          ))}
        </div>
        <h3 className="text-fg text-[17px] font-semibold tracking-[-0.01em]">{game.title}</h3>
        {game.description && (
          <p className="text-fg-muted text-[13px] leading-relaxed">{excerpt(game.description, 120)}</p>
        )}
        {game.releaseDate && <p className={META}>Released {formatDate(game.releaseDate)}</p>}
      </div>
    </Link>
  );
}

export function VideoCard({ video, i = 0 }: { video: Video; i?: number }) {
  return (
    <Link href={`/content/${video.youtubeId}`} className={CARD} style={item(i)}>
      <div className="relative aspect-video overflow-hidden bg-black">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={youtubeThumb(video.youtubeId)} alt="" loading="lazy" className="rf-zoom absolute inset-0 h-full w-full scale-[1.02] object-cover" />
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid size-14 place-items-center rounded-full bg-[image:var(--grad-press)] text-white shadow-glow transition-[scale] duration-300 ease-spring group-hover:scale-110">
            <PlayIcon size={22} />
          </span>
        </span>
        {video.isShort && <span className="rf-chip absolute top-3 left-3 bg-black/60 text-white">Short</span>}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-5">
        <h3 className="text-fg text-[15px] leading-snug font-semibold">{video.title}</h3>
        {video.publishedAt && <p className={META}>{formatDate(video.publishedAt)}</p>}
      </div>
    </Link>
  );
}

export function ReviewCard({ review, i = 0 }: { review: Review; i?: number }) {
  return (
    <Link href={`/reviews/${review.slug}`} className={CARD} style={item(i)}>
      <div className="relative aspect-[16/9] overflow-hidden [container-type:inline-size]">
        <Cover src={review.coverUrl} title={review.gameTitle} />
        <span className="absolute top-3 left-3 rounded-pill bg-black/60 px-3 py-1.5 backdrop-blur">
          <Stars rating={review.rating} size={14} />
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        {review.platform && (
          <div>
            <span className="rf-chip">{review.platform}</span>
          </div>
        )}
        <h3 className="text-fg text-[17px] font-semibold tracking-[-0.01em]">{review.gameTitle}</h3>
        <p className="text-fg-muted text-[13px] leading-relaxed">{excerpt(review.body, 140)}</p>
      </div>
    </Link>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="rf-card text-fg-muted grid place-items-center px-6 py-16 text-center text-sm">{children}</div>;
}
