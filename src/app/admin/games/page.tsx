import Link from "next/link";
import { asc, desc } from "drizzle-orm";
import { AdminBody, AdminTitle } from "@/components/admin/AdminHeader";
import { ListRow } from "@/components/admin/ListRow";
import { Cover } from "@/components/Cover";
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
        description="Games from your GitHub show up here on their own. Hidden ones stay off your site. The top game is the big one on your home page."
      >
        <Link href="/admin/games/new" className="rf-btn rf-btn-secondary">
          <PlusIcon /> Add a game
        </Link>
      </AdminTitle>
      <AdminBody>
      <ul className="space-y-3">
        {rows.map((g, i) => (
          <ListRow
            key={g.id}
            kind="games"
            id={g.id}
            i={i}
            visible={g.visible}
            title={g.title}
            subtitle={g.playUrl ? g.platforms.join(" · ") : "Not published yet"}
            thumb={<Cover src={g.coverUrl} title={g.title} />}
            editHref={`/admin/games/${g.id}`}
            first={i === 0}
            last={i === rows.length - 1}
          />
        ))}
      </ul>
      </AdminBody>
    </Shell>
  );
}
