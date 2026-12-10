import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Cover } from "@/components/Cover";
import { DetailSkeleton } from "@/components/DetailSkeleton";
import { ArrowLeft } from "@/components/icons";
import { Stage, Words } from "@/components/Stage";
import { Stars } from "@/components/Stars";
import { getReview, getText } from "@/lib/content";
import { excerpt, formatDate, paragraphs } from "@/lib/format";
import { abs, breadcrumbs, deanPerson, JsonLd } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/reviews/[slug]">): Promise<Metadata> {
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
            author: deanPerson({ youtube: text["links.youtube"], github: text["links.github"] }),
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
        <div className="st-sub mt-5 flex flex-wrap items-center gap-3">
          <Stars rating={review.rating} size={24} />
          <span className="text-fg text-lg font-bold">{review.rating}/5</span>
          {review.platform && <span className="rf-chip">{review.platform}</span>}
        </div>
      </header>

      <div className="st-sub rf-card relative aspect-video overflow-hidden shadow-card [container-type:inline-size]">
        <Cover src={review.coverUrl} title={review.gameTitle} />
      </div>

      {review.gameDescription && (
        <section className="st-dock bg-wash-2 mt-8 rounded-card px-5 py-4">
          <p className="text-fg-faint text-[10.5px] font-bold tracking-[0.12em] uppercase">About the game</p>
          <p className="text-fg-dim mt-2 text-sm leading-relaxed">{review.gameDescription}</p>
        </section>
      )}

      <section className="st-dock mt-10">
        <p className="rf-eyebrow">Dean&apos;s take</p>
        <div className="rf-prose mt-4">
          {paragraphs(review.body).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        {review.publishedAt && <p className="text-fg-faint mt-8 text-[13px]">Reviewed {formatDate(review.publishedAt)}</p>}
      </section>
    </Stage>
  );
}
