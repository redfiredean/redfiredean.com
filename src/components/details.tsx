import { Suspense } from "react";
import type { Challenge, Game, Review, Video } from "@/db/schema";
import { SITE } from "@/lib/sites";
import { formatDate, paragraphs } from "@/lib/format";
import { Cover } from "./Cover";
import { FunFacts, FunFactsSkeleton } from "./FunFacts";
import { GamePlayer } from "./GamePlayer";
import { CheckIcon, ExternalIcon, GitHubIcon, YouTubeIcon } from "./icons";
import { challengeCover } from "./cards";
import { ShareButton } from "./ShareButton";
import { Stars } from "./Stars";
import { VideoFacts, VideoFactsSkeleton } from "./VideoFacts";
import { VideoPlayer } from "./VideoPlayer";

/* What a game, video, review or trick shot challenge shows. The full page and the modal both render
   these, each around its own header, so the two can never drift apart. The
   modal passes `share={false}`: its toolbar already has a Share button. */

const LABEL = "text-fg-faint text-[10.5px] font-bold tracking-[0.12em] uppercase";

export const gamePath = (g: Game) => `/games/${g.slug}`;
export const videoPath = (v: Video) => `/content/${v.youtubeId}`;
export const reviewPath = (r: Review) => `/reviews/${r.slug}`;
export const challengePath = (c: Challenge) => `/challenges/${c.slug}`;

const youtubeUrl = (id: string, short: boolean) =>
  short ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`;

export function watchUrl(v: Video) {
  return youtubeUrl(v.youtubeId, v.isShort);
}

export function GameBody({ game, share = true }: { game: Game; share?: boolean }) {
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
      <div className="st-sub min-w-0">
        {game.playUrl ? (
          <GamePlayer url={game.playUrl} title={game.title} cover={game.coverUrl} />
        ) : (
          <div className="rf-card relative aspect-[4/3] overflow-hidden [container-type:inline-size]">
            <Cover src={game.coverUrl} title={game.title} />
          </div>
        )}
        {game.description && (
          <div className="rf-prose mt-8 max-w-[60ch]">
            {paragraphs(game.description).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        )}
      </div>

      <div className="st-dock space-y-4">
        <aside className="rf-card divide-sep h-fit divide-y">
          <div className="p-5">
            <p className={LABEL}>Platform</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {game.platforms.map((p) => (
                <span key={p} className="rf-chip">
                  {p}
                </span>
              ))}
            </div>
          </div>
          {game.releaseDate && (
            <div className="p-5">
              <p className={LABEL}>Released</p>
              <p className="text-fg mt-2 text-sm font-medium">{formatDate(game.releaseDate)}</p>
            </div>
          )}
          <div className="flex flex-col gap-2 p-5 empty:hidden">
            {game.playUrl && !game.playUrl.includes("github.io") && (
              <a href={game.playUrl} target="_blank" rel="noreferrer" className="rf-btn rf-btn-primary rf-btn-md w-full">
                <ExternalIcon /> Get the game
              </a>
            )}
            {share && <ShareButton path={gamePath(game)} title={game.title} className="rf-btn rf-btn-secondary rf-btn-md w-full" />}
            {game.sourceUrl && (
              <a href={game.sourceUrl} target="_blank" rel="noreferrer" className="rf-btn rf-btn-ghost rf-btn-md w-full">
                <GitHubIcon /> See the code
              </a>
            )}
          </div>
        </aside>
        <Suspense fallback={<FunFactsSkeleton />}>
          <FunFacts game={game} />
        </Suspense>
      </div>
    </div>
  );
}

export function VideoBody({ video, share = true }: { video: Video; share?: boolean }) {
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
      <div className="st-sub min-w-0">
        <VideoPlayer id={video.youtubeId} title={video.title} short={video.isShort} />
        {video.description && (
          <div className="rf-prose mt-8 max-w-[60ch]">
            {paragraphs(video.description).map((p, i) => (
              <p key={i} className="whitespace-pre-line">
                {p}
              </p>
            ))}
          </div>
        )}
      </div>

      <div className="st-dock space-y-4">
        <div className="rf-card flex flex-col gap-2 p-5">
          <a href={watchUrl(video)} target="_blank" rel="noreferrer" className="rf-btn rf-btn-primary rf-btn-md w-full">
            <YouTubeIcon /> Watch on YouTube
          </a>
          {share && <ShareButton path={videoPath(video)} title={video.title} className="rf-btn rf-btn-secondary rf-btn-md w-full" />}
        </div>
        <Suspense fallback={<VideoFactsSkeleton />}>
          <VideoFacts video={video} />
        </Suspense>
      </div>
    </div>
  );
}

export function ReviewRating({ review }: { review: Review }) {
  return (
    <div className="st-sub mt-5 flex flex-wrap items-center gap-3">
      <Stars rating={review.rating} size={24} />
      <span className="text-fg text-lg font-bold">{review.rating}/5</span>
      {review.platform && <span className="rf-chip">{review.platform}</span>}
    </div>
  );
}

export function ReviewBody({ review, share = true }: { review: Review; share?: boolean }) {
  return (
    <>
      <div className="st-sub rf-card relative aspect-video overflow-hidden shadow-card [container-type:inline-size]">
        <Cover src={review.coverUrl} title={review.gameTitle} />
      </div>

      {review.gameDescription && (
        <section className="st-dock rf-frost mt-8 rounded-card px-5 py-4">
          <p className={LABEL}>About the game</p>
          <p className="text-fg-dim mt-2 text-sm leading-relaxed">{review.gameDescription}</p>
        </section>
      )}

      <section className="st-dock mt-10">
        <p className="rf-eyebrow">{SITE.kid}&apos;s take</p>
        <div className="rf-prose mt-4">
          {paragraphs(review.body).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          {review.publishedAt ? <p className="text-fg-faint text-[13px]">Reviewed {formatDate(review.publishedAt)}</p> : <span />}
          {share && <ShareButton path={reviewPath(review)} title={`${review.gameTitle} review`} />}
        </div>
      </section>
    </>
  );
}

function Rules({ rules, className = "" }: { rules: string[]; className?: string }) {
  return (
    <section className={`rf-card p-5 ${className}`}>
      <p className={LABEL}>The rules</p>
      <ul className="mt-3.5 space-y-3">
        {rules.map((r, i) => (
          <li key={i} className="text-fg-dim flex gap-3 text-[14px] leading-snug">
            <CheckIcon size={17} className="text-accent mt-px shrink-0" />
            <span className="whitespace-pre-line">{r}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * A trick shot challenge: the shot landing, what it is, the rules, then how
 * to set it up (the walkthrough video and the numbered steps). On a wide
 * screen the rules sit in the side column; on a phone they come right after
 * the description, before the steps.
 */
export function ChallengeBody({ challenge: c, share = true }: { challenge: Challenge; share?: boolean }) {
  const hasHowTo = !!c.howtoVideo || c.steps.length > 0;
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
      <div className="st-sub min-w-0">
        {c.resultVideo ? (
          <VideoPlayer id={c.resultVideo} title={c.title} short={c.resultShort} />
        ) : (
          <div className="rf-card relative aspect-video overflow-hidden [container-type:inline-size]">
            <Cover src={challengeCover(c)} title={c.title} />
          </div>
        )}
        {c.description && (
          <div className="rf-prose mt-8 max-w-[60ch]">
            {paragraphs(c.description).map((p, i) => (
              <p key={i} className="whitespace-pre-line">
                {p}
              </p>
            ))}
          </div>
        )}
        {c.rules.length > 0 && <Rules rules={c.rules} className="mt-8 lg:hidden" />}

        {hasHowTo && (
          <section className="mt-14">
            <p className="rf-eyebrow">How to set it up</p>
            <h2 className="text-fg mt-2 text-[30px] leading-[1.1] font-bold tracking-[-0.02em]">Step by step</h2>
            {c.howtoVideo && (
              <div className="mt-6">
                <VideoPlayer id={c.howtoVideo} title={`How to set up ${c.title}`} short={c.howtoShort} />
              </div>
            )}
            {c.steps.length > 0 && (
              <ol className="mt-8 space-y-3">
                {c.steps.map((step, i) => (
                  <li key={i} className="rf-card flex gap-4 p-4">
                    <span className="shadow-glow grid size-9 shrink-0 place-items-center rounded-full bg-[image:var(--grad-brand)] text-[15px] font-extrabold text-white tabular-nums">
                      {i + 1}
                    </span>
                    <p className="text-fg-dim pt-1.5 text-[15px] leading-relaxed whitespace-pre-line">{step}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        )}
      </div>

      <div className="st-dock space-y-4 lg:sticky lg:top-24 lg:h-fit">
        {c.rules.length > 0 && <Rules rules={c.rules} className="max-lg:hidden" />}
        <div className="rf-card flex flex-col gap-2 p-5 empty:hidden">
          {c.resultVideo && (
            <a href={youtubeUrl(c.resultVideo, c.resultShort)} target="_blank" rel="noreferrer" className="rf-btn rf-btn-primary rf-btn-md w-full">
              <YouTubeIcon /> Watch on YouTube
            </a>
          )}
          {share && <ShareButton path={challengePath(c)} title={c.title} className="rf-btn rf-btn-secondary rf-btn-md w-full" />}
        </div>
      </div>
    </div>
  );
}
