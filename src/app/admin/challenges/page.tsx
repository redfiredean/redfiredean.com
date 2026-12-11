import Link from "next/link";
import { asc, desc } from "drizzle-orm";
import { AdminBody, AdminTitle } from "@/components/admin/AdminHeader";
import { AdminList } from "@/components/admin/AdminList";
import { challengeCover } from "@/components/cards";
import { PlusIcon } from "@/components/icons";
import { challenges, db } from "@/db";
import { requireAdmin } from "@/lib/admin";
import { Shell } from "../Shell";

export default async function AdminChallenges() {
  await requireAdmin();
  const rows = await db.select().from(challenges).orderBy(asc(challenges.position), desc(challenges.id));
  return (
    <Shell>
      <AdminTitle
        title="Trick Shot Challenge"
        back={{ href: "/admin", label: "Home" }}
        description="Drag to change the order, and hide any you're not ready to show."
      />
      <AdminBody>
        <Link href="/admin/challenges/new" className="rf-btn rf-btn-primary mb-6 w-full">
          <PlusIcon /> Add a new trick shot
        </Link>
        {rows.length === 0 && (
          <p className="rf-card text-fg-muted p-8 text-center text-sm">No trick shots yet. Add your first one!</p>
        )}
        <AdminList
          kind="challenges"
          rows={rows.map((c) => ({
            id: c.id,
            title: c.title,
            subtitle: `${c.steps.length} ${c.steps.length === 1 ? "step" : "steps"} · ${c.rules.length} ${c.rules.length === 1 ? "rule" : "rules"}`,
            visible: c.visible,
            editHref: `/admin/challenges/${c.id}`,
            image: challengeCover(c),
          }))}
        />
      </AdminBody>
    </Shell>
  );
}
