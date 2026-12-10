import Link from "next/link";
import { asc, desc } from "drizzle-orm";
import { AdminTitle } from "@/components/admin/AdminHeader";
import { ListRow } from "@/components/admin/ListRow";
import { Cover } from "@/components/Cover";
import { PlusIcon } from "@/components/icons";
import { Stars } from "@/components/Stars";
import { db, reviews } from "@/db";
import { requireAdmin } from "@/lib/admin";
import { Shell } from "../Shell";

export default async function AdminReviews() {
  await requireAdmin();
  const rows = await db.select().from(reviews).orderBy(asc(reviews.position), desc(reviews.id));
  return (
    <Shell>
      <AdminTitle title="Reviews" back={{ href: "/admin", label: "Home" }} />
      <Link href="/admin/reviews/new" className="btn btn-primary mb-6 min-h-14 w-full text-lg">
        <PlusIcon size={20} /> Write a new review
      </Link>
      {rows.length === 0 && (
        <p className="card p-8 text-center text-text-muted">No reviews yet. Write your first one!</p>
      )}
      <ul className="space-y-3">
        {rows.map((r, i) => (
          <ListRow
            key={r.id}
            kind="reviews"
            id={r.id}
            visible={r.visible}
            title={r.gameTitle}
            subtitle={<Stars rating={r.rating} size={14} />}
            thumb={<Cover src={r.coverUrl} title={r.gameTitle} />}
            editHref={`/admin/reviews/${r.id}`}
            first={i === 0}
            last={i === rows.length - 1}
          />
        ))}
      </ul>
    </Shell>
  );
}
