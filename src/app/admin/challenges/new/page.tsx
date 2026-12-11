import { AdminBody, AdminTitle } from "@/components/admin/AdminHeader";
import { requireAdmin } from "@/lib/admin";
import { Shell } from "../../Shell";
import { ChallengeForm } from "../ChallengeForm";
import { pickableVideos } from "../videos";

export default async function NewChallenge() {
  await requireAdmin();
  const videos = await pickableVideos();
  return (
    <Shell>
      <AdminTitle title="New trick shot" back={{ href: "/admin/challenges", label: "Trick Shot Challenge" }} />
      <AdminBody>
        <ChallengeForm videos={videos} />
      </AdminBody>
    </Shell>
  );
}
