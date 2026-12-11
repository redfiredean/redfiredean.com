import Link from "next/link";
import { Suspense, type CSSProperties, type ReactNode } from "react";
import type { Challenge, Game, Review, Video } from "@/db/schema";
import { excerpt, formatDate, youtubeThumb } from "@/lib/format";
import { getVideoStats } from "@/lib/video-stats";
import { Cover } from "./Cover";
import { EyeIcon, HeartIcon } from "./icons";
import { Stage } from "./Stage";
import { Stars } from "./Stars";

const item = (i: number) => ({ "--i": i }) as CSSProperties;

/** A staged grid: each card cascades in as it comes on screen. */
export function CardGrid({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <Stage as="div" items className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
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
        {video.isShort && <span className="rf-chip absolute top-3 left-3 bg-black/60 text-white">Short</span>}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <Suspense fallback={<div className="h-[22px]" />}>
          <VideoPills id={video.youtubeId} />
        </Suspense>
        <h3 className="text-fg text-[15px] leading-snug font-semibold">{video.title}</h3>
        {video.publishedAt && <p className={META}>{formatDate(video.publishedAt)}</p>}
      </div>
    </Link>
  );
}

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

/** Views and likes as chips, like a game card's platforms. Hidden until known. */
async function VideoPills({ id }: { id: string }) {
  const stats = await getVideoStats(id);
  const pills = [
    stats?.views != null && { Icon: EyeIcon, text: `${compact.format(stats.views)} ${stats.views === 1 ? "view" : "views"}` },
    stats?.likes != null && { Icon: HeartIcon, text: `${compact.format(stats.likes)} ${stats.likes === 1 ? "like" : "likes"}` },
  ].filter(Boolean) as { Icon: typeof EyeIcon; text: string }[];
  if (!pills.length) return <div className="h-[22px]" />;
  return (
    <div className="flex flex-wrap gap-1.5">
      {pills.map(({ Icon, text }) => (
        <span key={text} className="rf-chip">
          <Icon size={12} />
          {text}
        </span>
      ))}
    </div>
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

/** The challenge's picture: the uploaded thumbnail, else the shot video's frame. */
export const challengeCover = (c: Challenge) => c.coverUrl ?? (c.resultVideo ? youtubeThumb(c.resultVideo) : null);

export function ChallengeCard({ challenge: c, i = 0 }: { challenge: Challenge; i?: number }) {
  const chips = [
    c.steps.length > 0 && `${c.steps.length} ${c.steps.length === 1 ? "step" : "steps"}`,
    c.rules.length > 0 && `${c.rules.length} ${c.rules.length === 1 ? "rule" : "rules"}`,
  ].filter(Boolean) as string[];
  return (
    <Link href={`/challenges/${c.slug}`} className={CARD} style={item(i)}>
      <div className="relative aspect-video overflow-hidden [container-type:inline-size]">
        <Cover src={challengeCover(c)} title={c.title} />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        {chips.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {chips.map((t) => (
              <span key={t} className="rf-chip">
                {t}
              </span>
            ))}
          </div>
        )}
        <h3 className="text-fg text-[17px] font-semibold tracking-[-0.01em]">{c.title}</h3>
        {c.description && <p className="text-fg-muted text-[13px] leading-relaxed">{excerpt(c.description, 120)}</p>}
      </div>
    </Link>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="rf-card text-fg-muted grid place-items-center px-6 py-16 text-center text-sm">{children}</div>;
}
