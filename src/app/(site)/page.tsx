import Link from "next/link";
import { CardGrid, EmptyState, GameCard, ReviewCard, VideoCard } from "@/components/cards";
import { PlayIcon, YouTubeIcon } from "@/components/icons";
import { SectionHeading } from "@/components/PageHeader";
import { Stage, Words } from "@/components/Stage";
import { getGames, getReviews, getText, getVideos } from "@/lib/content";
import { abs, deanPerson, JsonLd, SITE_NAME, SITE_URL } from "@/lib/seo";

export default async function HomePage() {
  const [text, games, videos, reviews] = await Promise.all([getText(), getGames(), getVideos(), getReviews()]);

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
      <Stage className="mx-auto grid min-h-[calc(82svh-4rem)] max-w-[1000px] content-center justify-items-center px-8 py-20 text-center max-md:min-h-0 max-md:px-4 max-md:pt-14 max-md:pb-6">
        <div className="flex flex-col items-center">
          <p className="rf-eyebrow st-eyebrow">Red Fire</p>
          {/* The keynote's display size is set for a short chapter title; a
              hero line Dean writes can run long, so it steps down with length.
              It has the full width now, so the long size is still big. */}
          <h1
            className="rf-display text-fg mt-3"
            style={text["home.title"].length > 48 ? { fontSize: "clamp(38px, 5.4vw, 70px)" } : undefined}
          >
            <Words text={text["home.title"]} />
          </h1>
          <p className="st-sub text-fg-dim mt-6 max-w-[52ch] text-[17px] leading-relaxed text-pretty">{text["home.intro"]}</p>
          <div className="st-dock mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/games" className="rf-btn rf-btn-primary">
              <PlayIcon /> Play my games
            </Link>
            <a href={text["links.youtube"]} target="_blank" rel="noreferrer" className="rf-btn rf-btn-secondary rf-smoke-host">
              <YouTubeIcon /> Watch on YouTube
            </a>
          </div>
        </div>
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
