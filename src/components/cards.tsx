import Link from "next/link";
import type { Game, Review, Video } from "@/db/schema";
import { excerpt, formatDate, youtubeThumb } from "@/lib/format";
import { Cover } from "./Cover";
import { PlayIcon } from "./icons";
import { Stars } from "./Stars";

export function GameCard({ game }: { game: Game }) {
  return (
    <Link
      href={`/games/${game.slug}`}
      className="card card-link group flex flex-col overflow-hidden"
    >
      <div className="relative aspect-[16/10] overflow-hidden [container-type:inline-size]">
        <Cover src={game.coverUrl} title={game.title} />
        <span className="absolute right-3 bottom-3 grid size-11 place-items-center rounded-full bg-black/45 text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
          <PlayIcon size={18} />
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
        <div className="flex flex-wrap gap-1.5">
          {game.platforms.map((p) => (
            <span key={p} className="chip">
              {p}
            </span>
          ))}
        </div>
        <h3 className="font-display text-xl font-bold">{game.title}</h3>
        {game.description && (
          <p className="text-[0.95rem] leading-relaxed text-text-muted">
            {excerpt(game.description, 120)}
          </p>
        )}
        {game.releaseDate && (
          <p className="mt-auto pt-2 text-xs font-medium tracking-wide text-text-faint uppercase">
            Released {formatDate(game.releaseDate)}
          </p>
        )}
      </div>
    </Link>
  );
}

export function VideoCard({ video }: { video: Video }) {
  return (
    <Link
      href={`/content/${video.youtubeId}`}
      className="card card-link group flex flex-col overflow-hidden"
    >
      <div className="relative aspect-video overflow-hidden bg-black">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={youtubeThumb(video.youtubeId)}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full scale-[1.02] object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid size-14 place-items-center rounded-full bg-[var(--brand-to)]/90 text-white shadow-lg transition group-hover:scale-110">
            <PlayIcon size={22} />
          </span>
        </span>
        {video.isShort && <span className="chip absolute top-3 left-3 bg-black/60">Short</span>}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4 sm:p-5">
        <h3 className="font-display text-lg leading-snug font-bold">{video.title}</h3>
        {video.publishedAt && (
          <p className="mt-auto pt-1 text-xs font-medium tracking-wide text-text-faint uppercase">
            {formatDate(video.publishedAt)}
          </p>
        )}
      </div>
    </Link>
  );
}

export function ReviewCard({ review }: { review: Review }) {
  return (
    <Link
      href={`/reviews/${review.slug}`}
      className="card card-link group flex flex-col overflow-hidden"
    >
      <div className="relative aspect-[16/9] overflow-hidden [container-type:inline-size]">
        <Cover src={review.coverUrl} title={review.gameTitle} />
        <span className="absolute top-3 left-3 rounded-full bg-black/60 px-3 py-1.5 backdrop-blur">
          <Stars rating={review.rating} size={15} />
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
        {review.platform && (
          <div>
            <span className="chip">{review.platform}</span>
          </div>
        )}
        <h3 className="font-display text-xl font-bold">{review.gameTitle}</h3>
        <p className="text-[0.95rem] leading-relaxed text-text-muted">{excerpt(review.body, 140)}</p>
      </div>
    </Link>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="card grid place-items-center px-6 py-16 text-center text-text-muted">
      {children}
    </div>
  );
}
