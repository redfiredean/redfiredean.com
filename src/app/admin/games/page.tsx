import Link from "next/link";
import { asc, desc } from "drizzle-orm";
import { AdminBody, AdminTitle } from "@/components/admin/AdminHeader";
import { AdminList } from "@/components/admin/AdminList";
import { PlusIcon } from "@/components/icons";
import { db, games } from "@/db";
import { requireAdmin } from "@/lib/admin";
import { Shell } from "../Shell";

export default async function AdminGames() {
  await requireAdmin();
  const rows = await db.select().from(games).orderBy(asc(games.position), desc(games.id));
  return (
    <Shell>
      <AdminTitle
        title="Games"
        back={{ href: "/admin", label: "Home" }}
        description="Drag to change the order. The top game is the big one on your home page. Games from your GitHub show up here on their own."
      >
        <Link href="/admin/games/new" className="rf-btn rf-btn-secondary">
          <PlusIcon /> Add a game
        </Link>
      </AdminTitle>
      <AdminBody>
      <AdminList
        kind="games"
        rows={rows.map((g) => ({
          id: g.id,
          title: g.title,
          subtitle: g.playUrl ? g.platforms.join(" · ") : "Not published yet",
          visible: g.visible,
          editHref: `/admin/games/${g.id}`,
          image: g.coverUrl,
        }))}
      />
      </AdminBody>
    </Shell>
  );
}
