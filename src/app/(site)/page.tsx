import Link from "next/link";
import { CardGrid, EmptyState, GameCard, ReviewCard, VideoCard } from "@/components/cards";
import { Cover } from "@/components/Cover";
import { ArrowRight, PlayIcon, YouTubeIcon } from "@/components/icons";
import { SectionHeading } from "@/components/PageHeader";
import { Stage, Words } from "@/components/Stage";
import { getGames, getReviews, getText, getVideos } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { abs, deanPerson, JsonLd, SITE_NAME, SITE_URL } from "@/lib/seo";

export default async function HomePage() {
  const [text, games, videos, reviews] = await Promise.all([getText(), getGames(), getVideos(), getReviews()]);
  const featured = games[0];

  return (
    <>
      <JsonLd
        data={[
          {
            "@type": "WebSite",
            "@id": `${SITE_URL}/#website`,
            name: SITE_NAME,
            url: SITE_URL,
            description: text["home.intro"],
            publisher: { "@id": `${SITE_URL}/#dean` },
          },
          deanPerson({ youtube: text["links.youtube"], github: text["links.github"] }),
          {
            "@type": "ItemList",
            name: "Games by Red Fire Dean",
            itemListElement: games.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/games/${g.slug}`), name: g.title })),
          },
        ]}
      />
      <Stage className="mx-auto grid min-h-[calc(100svh-4rem)] max-w-[1100px] content-center items-center gap-12 px-8 py-16 max-md:min-h-0 max-md:px-4 max-md:pt-12 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <p className="rf-eyebrow st-eyebrow">Red Fire</p>
          {/* The keynote's display size is set for a short chapter title; a
              hero line Dean writes can run long, so it steps down with length. */}
          <h1
            className="rf-display text-fg mt-3"
            style={text["home.title"].length > 48 ? { fontSize: "clamp(38px, 4.6vw, 60px)" } : undefined}
          >
            <Words text={text["home.title"]} />
          </h1>
          <p className="st-sub text-fg-dim mt-6 max-w-[44ch] text-base leading-relaxed text-pretty">{text["home.intro"]}</p>
          <div className="st-dock mt-8 flex flex-wrap gap-3">
            <Link href="/games" className="rf-btn rf-btn-primary">
              <PlayIcon /> Play my games
            </Link>
            <a href={text["links.youtube"]} target="_blank" rel="noreferrer" className="rf-btn rf-btn-secondary">
              <YouTubeIcon /> Watch on YouTube
            </a>
          </div>
        </div>

        {featured && (
          <Link
            href={`/games/${featured.slug}`}
            className="rf-card rf-card-link st-item group relative block overflow-hidden shadow-card"
            style={{ "--st-base": "640ms" } as React.CSSProperties}
          >
            <div className="relative aspect-[4/5] [container-type:inline-size] sm:aspect-[4/3]">
              <Cover src={featured.coverUrl} title={featured.title} />
              <div className="absolute inset-0 bg-[linear-gradient(to_top,var(--bg-deep)_0%,var(--bg-deep)_22%,color-mix(in_oklab,var(--bg-deep)_80%,transparent)_42%,transparent_72%)]" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6">
                <div>
                  <p className="rf-eyebrow">Featured game</p>
                  <p className="text-fg mt-1.5 text-[26px] leading-tight font-bold tracking-[-0.02em]">{featured.title}</p>
                  {featured.releaseDate && <p className="text-fg-muted mt-1 text-[13px]">{formatDate(featured.releaseDate)}</p>}
                </div>
                <span className="rf-btn rf-btn-primary rf-btn-md shrink-0">
                  Play <ArrowRight />
                </span>
              </div>
            </div>
          </Link>
        )}
      </Stage>

      <Section>
        <Stage as="div" threshold={0.5}>
          <SectionHeading title="Games" href="/games" linkLabel="All games" />
        </Stage>
        {games.length ? (
          <CardGrid>
            {games.slice(0, 3).map((g, i) => (
              <GameCard key={g.id} game={g} i={i} />
            ))}
          </CardGrid>
        ) : (
          <EmptyState>New games are on the way.</EmptyState>
        )}
      </Section>

      <Section>
        <Stage as="div" threshold={0.5}>
          <SectionHeading title="Content" href="/content" linkLabel="All videos" />
        </Stage>
        {videos.length ? (
          <CardGrid>
            {videos.slice(0, 3).map((v, i) => (
              <VideoCard key={v.id} video={v} i={i} />
            ))}
          </CardGrid>
        ) : (
          <EmptyState>Videos are on the way.</EmptyState>
        )}
      </Section>

      {reviews.length > 0 && (
        <Section>
          <Stage as="div" threshold={0.5}>
            <SectionHeading title="Reviews" href="/reviews" linkLabel="All reviews" />
          </Stage>
          <CardGrid>
            {reviews.slice(0, 3).map((r, i) => (
              <ReviewCard key={r.id} review={r} i={i} />
            ))}
          </CardGrid>
        </Section>
      )}
    </>
  );
}

function Section({ children }: { children: React.ReactNode }) {
  return <section className="mx-auto max-w-[1100px] px-8 py-14 max-md:px-4 max-md:py-10">{children}</section>;
}
