import Link from "next/link";
import { asc, desc } from "drizzle-orm";
import { AdminBody, AdminTitle } from "@/components/admin/AdminHeader";
import { AdminList } from "@/components/admin/AdminList";
import { PlusIcon } from "@/components/icons";
import { db, reviews } from "@/db";
import { requireAdmin } from "@/lib/admin";
import { Shell } from "../Shell";

export default async function AdminReviews() {
  await requireAdmin();
  const rows = await db.select().from(reviews).orderBy(asc(reviews.position), desc(reviews.id));
  return (
    <Shell>
      <AdminTitle title="Reviews" back={{ href: "/admin", label: "Home" }} />
      <AdminBody>
      <Link href="/admin/reviews/new" className="rf-btn rf-btn-primary mb-6 w-full">
        <PlusIcon /> Write a new review
      </Link>
      {rows.length === 0 && (
        <p className="rf-card text-fg-muted p-8 text-center text-sm">No reviews yet. Write your first one!</p>
      )}
      <AdminList
        kind="reviews"
        rows={rows.map((r) => ({
          id: r.id,
          title: r.gameTitle,
          rating: r.rating,
          visible: r.visible,
          editHref: `/admin/reviews/${r.id}`,
          image: r.coverUrl,
        }))}
      />
      </AdminBody>
    </Shell>
  );
}
