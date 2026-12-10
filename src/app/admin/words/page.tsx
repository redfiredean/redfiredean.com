import { AdminBody, AdminTitle } from "@/components/admin/AdminHeader";
import { db, settings } from "@/db";
import { requireAdmin } from "@/lib/admin";
import { TEXT_DEFAULTS } from "@/lib/site";
import { Shell } from "../Shell";
import { WordsForm } from "./WordsForm";

export default async function AdminWords() {
  await requireAdmin();
  const rows = await db.select().from(settings);
  const values: Record<string, string> = { ...TEXT_DEFAULTS };
  for (const r of rows) if (!r.key.startsWith("_")) values[r.key] = r.value;
  return (
    <Shell>
      <AdminTitle title="Words" back={{ href: "/admin", label: "Home" }} description="Change any text on your site, then hit Save." />
      <AdminBody>
        <WordsForm values={values} />
      </AdminBody>
    </Shell>
  );
}
