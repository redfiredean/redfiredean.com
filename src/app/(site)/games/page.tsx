import type { Metadata } from "next";
import { EmptyState, GameCard } from "@/components/cards";
import { PageHeader } from "@/components/PageHeader";
import { getGames, getText } from "@/lib/content";

export const metadata: Metadata = { title: "Games" };

export default async function GamesPage() {
  const [text, games] = await Promise.all([getText(), getGames()]);
  return (
    <>
      <PageHeader title="Games" intro={text["games.intro"]} />
      <section className="mx-auto max-w-6xl px-5 sm:px-8">
        {games.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {games.map((g) => (
              <GameCard key={g.id} game={g} />
            ))}
          </div>
        ) : (
          <EmptyState>New games are on the way.</EmptyState>
        )}
      </section>
    </>
  );
}
