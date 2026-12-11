import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/DetailSkeleton";
import { ReviewBody, ReviewRating } from "@/components/details";
import { ArrowLeft } from "@/components/icons";
import { Stage, Words } from "@/components/Stage";
import { getReview, getText } from "@/lib/content";
import { excerpt } from "@/lib/format";
import { abs, breadcrumbs, sitePerson, JsonLd } from "@/lib/seo";
import { hasSection } from "@/lib/sites";

export async function generateMetadata({ params }: PageProps<"/reviews/[slug]">): Promise<Metadata> {
  if (!hasSection("/reviews")) return {};
  const review = await getReview((await params).slug);
  if (!review) return { title: "Review not found", robots: { index: false } };
  const title = `${review.gameTitle} review: ${review.rating}/5`;
  const description = excerpt(review.body, 160);
  return {
    title,
    description,
    alternates: { canonical: `/reviews/${review.slug}` },
    openGraph: { title, description, type: "article", images: review.coverUrl ? [review.coverUrl] : undefined },
  };
}

export default function ReviewPage({ params }: PageProps<"/reviews/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <ReviewDetail params={params} />
    </Suspense>
  );
}

async function ReviewDetail({ params }: { params: Promise<{ slug: string }> }) {
  if (!hasSection("/reviews")) notFound();
  const [review, text] = await Promise.all([getReview((await params).slug), getText()]);
  if (!review) notFound();

  return (
    <Stage as="article" threshold={0.05} className="mx-auto max-w-[860px] px-8 pt-10 max-md:px-4 max-md:pt-6">
      <JsonLd
        data={[
          {
            "@type": "Review",
            name: `${review.gameTitle} review`,
            url: abs(`/reviews/${review.slug}`),
            reviewBody: review.body,
            datePublished: review.publishedAt ?? undefined,
            author: sitePerson({ youtube: text["links.youtube"], github: text["links.github"] }),
            reviewRating: { "@type": "Rating", ratingValue: review.rating, bestRating: 5, worstRating: 0.5 },
            itemReviewed: {
              "@type": "VideoGame",
              name: review.gameTitle,
              description: review.gameDescription || undefined,
              gamePlatform: review.platform || undefined,
              image: review.coverUrl ?? undefined,
            },
          },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Reviews", path: "/reviews" },
            { name: review.gameTitle, path: `/reviews/${review.slug}` },
          ]),
        ]}
      />
      <Link href="/reviews" className="st-eyebrow rf-btn rf-btn-ghost rf-btn-md -ml-4">
        <ArrowLeft /> All reviews
      </Link>
      <header className="mt-4 mb-10">
        <p className="rf-eyebrow st-eyebrow">Red Fire Reviews</p>
        <h1 className="rf-display text-fg mt-3">
          <Words text={review.gameTitle} />
        </h1>
        <ReviewRating review={review} />
      </header>

      <ReviewBody review={review} />
    </Stage>
  );
}
