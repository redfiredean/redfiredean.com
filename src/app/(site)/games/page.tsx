import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CardGrid, EmptyState, GameCard } from "@/components/cards";
import { PageHeader } from "@/components/PageHeader";
import { abs, JsonLd } from "@/lib/seo";
import { getGames, getText } from "@/lib/content";
import { hasSection } from "@/lib/sites";

export const metadata: Metadata = {
  title: "Games",
  description: "Browser games Dean built from scratch. Play them free, right here.",
  alternates: { canonical: "/games" },
};

export default async function GamesPage() {
  if (!hasSection("/games")) notFound();
  const [text, games] = await Promise.all([getText(), getGames()]);
  return (
    <>
      <JsonLd
        data={{
          "@type": "ItemList",
          name: "Games by Red Fire Dean",
          itemListElement: games.map((x, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/games/${x.slug}`), name: x.title })),
        }}
      />
      <PageHeader section="/games" title="Games" intro={text["games.intro"]} />
      <section className="mx-auto max-w-[1100px] px-8 max-md:px-4">
        {games.length ? (
          <CardGrid>
            {games.map((g, i) => (
              <GameCard key={g.id} game={g} i={i % 6} />
            ))}
          </CardGrid>
        ) : (
          <EmptyState>New games are on the way.</EmptyState>
        )}
      </section>
    </>
  );
}
