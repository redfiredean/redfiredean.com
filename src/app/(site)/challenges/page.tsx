import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CardGrid, ChallengeCard, EmptyState } from "@/components/cards";
import { PageHeader } from "@/components/PageHeader";
import { abs, JsonLd } from "@/lib/seo";
import { getChallenges, getText } from "@/lib/content";
import { hasSection, SITE } from "@/lib/sites";

export const metadata: Metadata = {
  title: "Trick Shot Challenge",
  description: `${SITE.kid}'s trick shots, with the setup, the steps and the rules, so you can try them at home.`,
  alternates: { canonical: "/challenges" },
};

export default async function ChallengesPage() {
  if (!hasSection("/challenges")) notFound();
  const [text, challenges] = await Promise.all([getText(), getChallenges()]);
  return (
    <>
      <JsonLd
        data={{
          "@type": "ItemList",
          name: `${SITE.name}'s trick shot challenges`,
          itemListElement: challenges.map((x, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/challenges/${x.slug}`), name: x.title })),
        }}
      />
      <PageHeader section="/challenges" title="Trick Shot Challenge" intro={text["challenges.intro"]} />
      <section className="mx-auto max-w-[1100px] px-8 max-md:px-4">
        {challenges.length ? (
          <CardGrid>
            {challenges.map((c, i) => (
              <ChallengeCard key={c.id} challenge={c} i={i % 6} />
            ))}
          </CardGrid>
        ) : (
          <EmptyState>The first challenge is on its way.</EmptyState>
        )}
      </section>
    </>
  );
}
