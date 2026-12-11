import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CardGrid, EmptyState, ReviewCard } from "@/components/cards";
import { PageHeader } from "@/components/PageHeader";
import { abs, JsonLd } from "@/lib/seo";
import { getReviews, getText } from "@/lib/content";
import { hasSection } from "@/lib/sites";

export const metadata: Metadata = {
  title: "Reviews",
  description: "Dean's star ratings and honest reviews of the games he plays.",
  alternates: { canonical: "/reviews" },
};

export default async function ReviewsPage() {
  if (!hasSection("/reviews")) notFound();
  const [text, reviews] = await Promise.all([getText(), getReviews()]);
  return (
    <>
      <JsonLd
        data={{
          "@type": "ItemList",
          name: "Red Fire Dean's game reviews",
          itemListElement: reviews.map((x, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/reviews/${x.slug}`), name: `${x.gameTitle} review` })),
        }}
      />
      <PageHeader section="/reviews" title="Reviews" intro={text["reviews.intro"]} />
      <section className="mx-auto max-w-[1100px] px-8 max-md:px-4">
        {reviews.length ? (
          <CardGrid>
            {reviews.map((r, i) => (
              <ReviewCard key={r.id} review={r} i={i % 6} />
            ))}
          </CardGrid>
        ) : (
          <EmptyState>First reviews are coming soon.</EmptyState>
        )}
      </section>
    </>
  );
}
