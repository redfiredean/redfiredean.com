import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { AdminTitle } from "@/components/admin/AdminHeader";
import { db, reviews } from "@/db";
import { requireAdmin } from "@/lib/admin";
import { Shell } from "../../Shell";
import { ReviewForm } from "../ReviewForm";

export default async function EditReview({ params }: PageProps<"/admin/reviews/[id]">) {
  await requireAdmin();
  const id = Number((await params).id);
  const [review] = Number.isFinite(id) ? await db.select().from(reviews).where(eq(reviews.id, id)) : [];
  if (!review) notFound();
  return (
    <Shell>
      <AdminTitle title={review.gameTitle} back={{ href: "/admin/reviews", label: "Reviews" }}>
        {review.visible && (
          <a href={`/reviews/${review.slug}`} target="_blank" className="btn btn-ghost">
            View on site →
          </a>
        )}
      </AdminTitle>
      <ReviewForm review={review} />
    </Shell>
  );
}
