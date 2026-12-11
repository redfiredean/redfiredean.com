import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { AdminBody, AdminTitle } from "@/components/admin/AdminHeader";
import { challenges, db } from "@/db";
import { requireAdmin } from "@/lib/admin";
import { Shell } from "../../Shell";
import { ChallengeForm } from "../ChallengeForm";
import { pickableVideos } from "../videos";

export default async function EditChallenge({ params }: PageProps<"/admin/challenges/[id]">) {
  await requireAdmin();
  const id = Number((await params).id);
  const [[challenge], videos] = await Promise.all([
    Number.isFinite(id) ? db.select().from(challenges).where(eq(challenges.id, id)) : Promise.resolve([]),
    pickableVideos(),
  ]);
  if (!challenge) notFound();
  return (
    <Shell>
      <AdminTitle title={challenge.title} back={{ href: "/admin/challenges", label: "Trick Shot Challenge" }}>
        {challenge.visible && (
          <a href={`/challenges/${challenge.slug}`} target="_blank" className="rf-btn rf-btn-ghost rf-btn-md">
            View on site →
          </a>
        )}
      </AdminTitle>
      <AdminBody>
        <ChallengeForm challenge={challenge} videos={videos} />
      </AdminBody>
    </Shell>
  );
}
