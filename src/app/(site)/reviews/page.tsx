import type { Metadata } from "next";
import { EmptyState, ReviewCard } from "@/components/cards";
import { PageHeader } from "@/components/PageHeader";
import { getReviews, getText } from "@/lib/content";

export const metadata: Metadata = { title: "Reviews" };

export default async function ReviewsPage() {
  const [text, reviews] = await Promise.all([getText(), getReviews()]);
  return (
    <>
      <PageHeader title="Reviews" intro={text["reviews.intro"]} />
      <section className="mx-auto max-w-6xl px-5 sm:px-8">
        {reviews.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </div>
        ) : (
          <EmptyState>First reviews are coming soon.</EmptyState>
        )}
      </section>
    </>
  );
}
