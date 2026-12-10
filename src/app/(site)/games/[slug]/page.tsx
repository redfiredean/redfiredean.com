import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Cover } from "@/components/Cover";
import { DetailSkeleton } from "@/components/DetailSkeleton";
import { GamePlayer } from "@/components/GamePlayer";
import { ArrowLeft, ExternalIcon, GitHubIcon } from "@/components/icons";
import { getGame } from "@/lib/content";
import { excerpt, formatDate, paragraphs } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/games/[slug]">): Promise<Metadata> {
  const game = await getGame((await params).slug);
  if (!game) return { title: "Game not found" };
  return {
    title: game.title,
    description: excerpt(game.description, 160),
    openGraph: game.coverUrl ? { images: [game.coverUrl] } : undefined,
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
  const game = await getGame((await params).slug);
  if (!game) notFound();

  return (
    <article className="mx-auto max-w-6xl px-5 pt-8 sm:px-8 sm:pt-12">
      <Link href="/games" className="btn btn-ghost -ml-3 text-sm">
        <ArrowLeft size={16} /> All games
      </Link>
      <header className="mt-4 mb-8">
        <p className="eyebrow">Red Fire Games</p>
        <h1 className="font-display mt-2 text-4xl font-extrabold sm:text-6xl">{game.title}</h1>
      </header>

      <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
        <div>
          {game.playUrl ? (
            <GamePlayer url={game.playUrl} title={game.title} />
          ) : (
            <div className="card relative aspect-video overflow-hidden [container-type:inline-size]">
              <Cover src={game.coverUrl} title={game.title} />
            </div>
          )}
          {game.description && (
            <div className="prose-rf mt-8 max-w-2xl">
              {paragraphs(game.description).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          )}
        </div>

        <aside className="card h-fit divide-y-[0.5px] divide-sep">
          <div className="p-5">
            <p className="text-xs font-semibold tracking-wider text-text-faint uppercase">Platform</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {game.platforms.map((p) => (
                <span key={p} className="chip text-sm">
                  {p}
                </span>
              ))}
            </div>
          </div>
          {game.releaseDate && (
            <div className="p-5">
              <p className="text-xs font-semibold tracking-wider text-text-faint uppercase">Released</p>
              <p className="mt-1.5 font-medium">{formatDate(game.releaseDate)}</p>
            </div>
          )}
          <div className="flex flex-col gap-2 p-5">
            {game.playUrl && !game.playUrl.includes("github.io") && (
              <a href={game.playUrl} target="_blank" rel="noreferrer" className="btn btn-primary w-full">
                <ExternalIcon size={18} /> Get the game
              </a>
            )}
            {game.sourceUrl && (
              <a href={game.sourceUrl} target="_blank" rel="noreferrer" className="btn btn-secondary w-full">
                <GitHubIcon size={18} /> See the code
              </a>
            )}
          </div>
        </aside>
      </div>
    </article>
  );
}
