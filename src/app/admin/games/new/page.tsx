import { AdminBody, AdminTitle } from "@/components/admin/AdminHeader";
import { requireAdmin } from "@/lib/admin";
import { Shell } from "../../Shell";
import { GameForm } from "../GameForm";

export default async function NewGame() {
  await requireAdmin();
  return (
    <Shell>
      <AdminTitle
        title="Add a game"
        back={{ href: "/admin/games", label: "Games" }}
        description="For games that aren't on GitHub, like an iPhone game. Browser games you publish with Claude show up on their own."
      />
      <AdminBody>
        <GameForm />
      </AdminBody>
    </Shell>
  );
}
