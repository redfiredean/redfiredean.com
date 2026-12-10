/* eslint-disable @next/next/no-img-element */
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { AdminBody, AdminTitle } from "@/components/admin/AdminHeader";
import { db, videos } from "@/db";
import { requireAdmin } from "@/lib/admin";
import { youtubeThumb } from "@/lib/format";
import { Shell } from "../../Shell";
import { VideoForm } from "./VideoForm";

export default async function EditVideo({ params }: PageProps<"/admin/videos/[id]">) {
  await requireAdmin();
  const id = Number((await params).id);
  const [video] = Number.isFinite(id) ? await db.select().from(videos).where(eq(videos.id, id)) : [];
  if (!video) notFound();
  return (
    <Shell>
      <AdminTitle title="Edit video" back={{ href: "/admin/videos", label: "Videos" }} />
      <AdminBody>
        <div className="rf-card relative mb-8 aspect-video max-w-md overflow-hidden">
          <img src={youtubeThumb(video.youtubeId)} alt="" className="absolute inset-0 h-full w-full object-cover" />
        </div>
        <VideoForm video={video} />
      </AdminBody>
    </Shell>
  );
}
