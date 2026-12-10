import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { AdminBody, AdminTitle } from "@/components/admin/AdminHeader";
import { db, games } from "@/db";
import { requireAdmin } from "@/lib/admin";
import { Shell } from "../../Shell";
import { GameForm } from "../GameForm";

export default async function EditGame({ params }: PageProps<"/admin/games/[id]">) {
  await requireAdmin();
  const id = Number((await params).id);
  const [game] = Number.isFinite(id) ? await db.select().from(games).where(eq(games.id, id)) : [];
  if (!game) notFound();
  return (
    <Shell>
      <AdminTitle title={game.title} back={{ href: "/admin/games", label: "Games" }}>
        {game.visible && (
          <a href={`/games/${game.slug}`} target="_blank" className="rf-btn rf-btn-ghost rf-btn-md">
            View on site →
          </a>
        )}
      </AdminTitle>
      <AdminBody>
        <GameForm game={game} />
      </AdminBody>
    </Shell>
  );
}
