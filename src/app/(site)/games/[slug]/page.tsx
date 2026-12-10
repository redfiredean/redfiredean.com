import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Cover } from "@/components/Cover";
import { DetailSkeleton } from "@/components/DetailSkeleton";
import { GamePlayer } from "@/components/GamePlayer";
import { ArrowLeft, ExternalIcon, GitHubIcon } from "@/components/icons";
import { Stage, Words } from "@/components/Stage";
import { getGame, getText } from "@/lib/content";
import { excerpt, formatDate, paragraphs } from "@/lib/format";
import { abs, breadcrumbs, deanPerson, JsonLd } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/games/[slug]">): Promise<Metadata> {
  const game = await getGame((await params).slug);
  if (!game) return { title: "Game not found", robots: { index: false } };
  const description = excerpt(game.description || `${game.title}, a game made by Red Fire Dean.`, 160);
  return {
    title: game.title,
    description,
    alternates: { canonical: `/games/${game.slug}` },
    openGraph: { title: game.title, description, type: "website", images: game.coverUrl ? [game.coverUrl] : undefined },
  };
}

export default function GamePage({ params }: PageProps<"/games/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <GameDetail params={params} />
    </Suspense>
  );
}

const LABEL = "text-fg-faint text-[10.5px] font-bold tracking-[0.12em] uppercase";

async function GameDetail({ params }: { params: Promise<{ slug: string }> }) {
  const [game, text] = await Promise.all([getGame((await params).slug), getText()]);
  if (!game) notFound();
  const links = { youtube: text["links.youtube"], github: text["links.github"] };

  return (
    <Stage as="article" threshold={0.05} className="mx-auto max-w-[1100px] px-8 pt-10 max-md:px-4 max-md:pt-6">
      <JsonLd
        data={[
          {
            "@type": "VideoGame",
            name: game.title,
            description: game.description,
            url: abs(`/games/${game.slug}`),
            image: game.coverUrl ?? undefined,
            gamePlatform: game.platforms,
            applicationCategory: "Game",
            operatingSystem: game.platforms.includes("Browser") ? "Web browser" : game.platforms.join(", "),
            datePublished: game.releaseDate ?? undefined,
            author: deanPerson(links),
            creator: { "@id": abs("/#dean") },
            offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
            ...(game.playUrl ? { gameLocation: game.playUrl, sameAs: game.playUrl } : {}),
            ...(game.sourceUrl ? { codeRepository: game.sourceUrl } : {}),
          },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Games", path: "/games" },
            { name: game.title, path: `/games/${game.slug}` },
          ]),
        ]}
      />
      <Link href="/games" className="st-eyebrow rf-btn rf-btn-ghost rf-btn-md -ml-4">
        <ArrowLeft /> All games
      </Link>
      <header className="mt-4 mb-10">
        <p className="rf-eyebrow st-eyebrow">Red Fire Games</p>
        <h1 className="rf-display text-fg mt-3">
          <Words text={game.title} />
        </h1>
      </header>

      <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
        <div className="st-sub">
          {game.playUrl ? (
            <GamePlayer url={game.playUrl} title={game.title} />
          ) : (
            <div className="rf-card relative aspect-video overflow-hidden [container-type:inline-size]">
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

        <aside className="rf-card st-dock divide-sep h-fit divide-y">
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
          <div className="flex flex-col gap-2 p-5">
            {game.playUrl && !game.playUrl.includes("github.io") && (
              <a href={game.playUrl} target="_blank" rel="noreferrer" className="rf-btn rf-btn-primary rf-btn-md w-full">
                <ExternalIcon /> Get the game
              </a>
            )}
            {game.sourceUrl && (
              <a href={game.sourceUrl} target="_blank" rel="noreferrer" className="rf-btn rf-btn-secondary rf-btn-md w-full">
                <GitHubIcon /> See the code
              </a>
            )}
          </div>
        </aside>
      </div>
    </Stage>
  );
}
