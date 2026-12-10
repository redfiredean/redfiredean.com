import Link from "next/link";
import { EmptyState, GameCard, ReviewCard, VideoCard } from "@/components/cards";
import { Cover } from "@/components/Cover";
import { ArrowRight, PlayIcon, YouTubeIcon } from "@/components/icons";
import { SectionHeading } from "@/components/PageHeader";
import { getGames, getReviews, getText, getVideos } from "@/lib/content";
import { formatDate } from "@/lib/format";

export default async function HomePage() {
  const [text, games, videos, reviews] = await Promise.all([
    getText(),
    getGames(),
    getVideos(),
    getReviews(),
  ]);
  const featured = games[0];

  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-12 pb-16 sm:px-8 sm:pt-20 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:pb-24">
        <div>
          <p className="eyebrow">Red Fire</p>
          <h1 className="font-display mt-3 text-[2.6rem] leading-[1.02] font-extrabold sm:text-6xl lg:text-[4.2rem]">
            {text["home.title"]}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-text-dim sm:text-xl">
            {text["home.intro"]}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/games" className="btn btn-primary min-h-13 px-6 text-base">
              <PlayIcon size={18} /> Play my games
            </Link>
            <a
              href={text["links.youtube"]}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary min-h-13 px-6 text-base"
            >
              <YouTubeIcon size={20} /> Watch on YouTube
            </a>
          </div>
        </div>

        {featured && (
          <Link
            href={`/games/${featured.slug}`}
            className="card card-link group relative block overflow-hidden shadow-[var(--shadow-card)]"
          >
            <div className="relative aspect-[4/3] [container-type:inline-size]">
              <Cover src={featured.coverUrl} title={featured.title} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                <div>
                  <p className="eyebrow">Newest game</p>
                  <p className="font-display mt-1 text-2xl font-extrabold text-white sm:text-3xl">
                    {featured.title}
                  </p>
                  {featured.releaseDate && (
                    <p className="mt-1 text-sm text-white/70">{formatDate(featured.releaseDate)}</p>
                  )}
                </div>
                <span className="btn btn-primary shrink-0">
                  Play <ArrowRight size={18} />
                </span>
              </div>
            </div>
          </Link>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <SectionHeading title="Games" href="/games" linkLabel="All games" />
        {games.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {games.slice(0, 3).map((g) => (
              <GameCard key={g.id} game={g} />
            ))}
          </div>
        ) : (
          <EmptyState>New games are on the way.</EmptyState>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <SectionHeading title="Content" href="/content" linkLabel="All videos" />
        {videos.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {videos.slice(0, 3).map((v) => (
              <VideoCard key={v.id} video={v} />
            ))}
          </div>
        ) : (
          <EmptyState>Videos are on the way.</EmptyState>
        )}
      </section>

      {reviews.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
          <SectionHeading title="Reviews" href="/reviews" linkLabel="All reviews" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.slice(0, 3).map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
