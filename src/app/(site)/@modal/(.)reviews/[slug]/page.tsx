import { ReviewBody, ReviewRating, reviewPath } from "@/components/details";
import { ModalBody, ModalToolbar } from "@/components/Modal";
import { Stage } from "@/components/Stage";
import { getReviews } from "@/lib/content";
import { neighbours } from "@/lib/neighbours";
import { hasSection } from "@/lib/sites";

/* Built ahead of time so next/previous can prefetch and swap instantly. */
/* The whole modal depends on which item it is, so there's no shared shell to
   show early. Letting the route block keeps the current item on screen until
   the next one is ready: next/previous swap with no loading flash. */
export const instant = false;

export async function generateStaticParams() {
  if (!hasSection("/reviews")) return [{ slug: "none" }];
  const reviews = await getReviews();
  return reviews.length ? reviews.map((r) => ({ slug: r.slug })) : [{ slug: "none" }];
}

export default async function ReviewModal({ params }: PageProps<"/reviews/[slug]">) {
  const { slug } = await params;
  const reviews = hasSection("/reviews") ? await getReviews() : [];
  const review = reviews.find((r) => r.slug === slug);
  // Nothing to show (a hidden item, or the build's "none" placeholder when a
  // list is empty, or a section this site doesn't have): no modal.
  if (!review) return null;
  const nav = neighbours(reviews, (r) => r.id === review.id, (r) => ({ href: reviewPath(r), title: `${r.gameTitle} review` }));

  return (
    <>
      <ModalToolbar kind="reviews" title={`${review.gameTitle} review`} path={reviewPath(review)} {...nav} />
      <ModalBody>
        <Stage as="article" threshold={0.01} className="mx-auto max-w-[860px] p-8 max-md:p-4">
          <header className="mb-8">
            <h2 className="text-fg st-eyebrow text-[clamp(28px,3.6vw,44px)] leading-[1.06] font-extrabold tracking-[-0.03em] text-balance">
              {review.gameTitle}
            </h2>
            <ReviewRating review={review} />
          </header>
          <ReviewBody review={review} share={false} />
        </Stage>
      </ModalBody>
    </>
  );
}
