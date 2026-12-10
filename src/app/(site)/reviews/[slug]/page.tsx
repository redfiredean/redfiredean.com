import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Cover } from "@/components/Cover";
import { DetailSkeleton } from "@/components/DetailSkeleton";
import { ArrowLeft } from "@/components/icons";
import { Stars } from "@/components/Stars";
import { getReview } from "@/lib/content";
import { excerpt, formatDate, paragraphs } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/reviews/[slug]">): Promise<Metadata> {
  const review = await getReview((await params).slug);
  if (!review) return { title: "Review not found" };
  return {
    title: `${review.gameTitle} review`,
    description: excerpt(review.body, 160),
    openGraph: review.coverUrl ? { images: [review.coverUrl] } : undefined,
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
  const review = await getReview((await params).slug);
  if (!review) notFound();

  return (
    <article className="mx-auto max-w-4xl px-5 pt-8 sm:px-8 sm:pt-12">
      <Link href="/reviews" className="btn btn-ghost -ml-3 text-sm">
        <ArrowLeft size={16} /> All reviews
      </Link>
      <header className="mt-4 mb-8">
        <p className="eyebrow">Red Fire Reviews</p>
        <h1 className="font-display mt-2 text-4xl font-extrabold sm:text-6xl">{review.gameTitle}</h1>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Stars rating={review.rating} size={26} />
          <span className="font-display text-xl font-bold">{review.rating}/5</span>
          {review.platform && <span className="chip text-sm">{review.platform}</span>}
        </div>
      </header>

      <div className="card relative aspect-[16/9] overflow-hidden shadow-[var(--shadow-card)] [container-type:inline-size]">
        <Cover src={review.coverUrl} title={review.gameTitle} />
      </div>

      {review.gameDescription && (
        <section className="card mt-8 p-5 sm:p-6">
          <p className="text-xs font-semibold tracking-wider text-text-faint uppercase">About the game</p>
          <p className="mt-2 leading-relaxed text-text-dim">{review.gameDescription}</p>
        </section>
      )}

      <section className="mt-10">
        <p className="eyebrow">Dean&apos;s take</p>
        <div className="prose-rf mt-3">
          {paragraphs(review.body).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        {review.publishedAt && (
          <p className="mt-8 text-sm text-text-faint">Reviewed {formatDate(review.publishedAt)}</p>
        )}
      </section>
    </article>
  );
}
