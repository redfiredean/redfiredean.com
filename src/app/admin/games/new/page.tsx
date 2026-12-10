import { AdminTitle } from "@/components/admin/AdminHeader";
import { requireAdmin } from "@/lib/admin";
import { Shell } from "../../Shell";
import { GameForm } from "../GameForm";

export default async function NewGame() {
  await requireAdmin();
  return (
    <Shell>
      <AdminTitle title="Add a game" back={{ href: "/admin/games", label: "Games" }} />
      <p className="-mt-4 mb-6 text-text-muted">
        For games that aren&apos;t on GitHub, like an iPhone game. Browser games you publish with Claude show up
        on their own.
      </p>
      <GameForm />
    </Shell>
  );
}
