import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/DetailSkeleton";
import { GameBody } from "@/components/details";
import { ArrowLeft } from "@/components/icons";
import { Stage, Words } from "@/components/Stage";
import { getGame, getText } from "@/lib/content";
import { excerpt } from "@/lib/format";
import { abs, breadcrumbs, sitePerson, JsonLd } from "@/lib/seo";
import { hasSection, SITE } from "@/lib/sites";

export async function generateMetadata({ params }: PageProps<"/games/[slug]">): Promise<Metadata> {
  if (!hasSection("/games")) return {};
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

async function GameDetail({ params }: { params: Promise<{ slug: string }> }) {
  if (!hasSection("/games")) notFound();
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
            author: sitePerson(links),
            creator: { "@id": abs(`/#${SITE.id}`) },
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

      <GameBody game={game} />
    </Stage>
  );
}
