import { asc, desc } from "drizzle-orm";
import { AdminBody, AdminTitle } from "@/components/admin/AdminHeader";
import { AdminList } from "@/components/admin/AdminList";
import { db, videos } from "@/db";
import { requireAdmin } from "@/lib/admin";
import { formatDate, youtubeThumb } from "@/lib/format";
import { Shell } from "../Shell";
import { AddVideo } from "./AddVideo";

export default async function AdminVideos() {
  await requireAdmin();
  const rows = await db.select().from(videos).orderBy(asc(videos.position), desc(videos.publishedAt));
  return (
    <Shell>
      <AdminTitle
        title="Videos"
        back={{ href: "/admin", label: "Home" }}
        description="New YouTube uploads show up here on their own. Drag to change the order, and hide any you don't want on your site."
      />
      <AdminBody>
      <AddVideo />
      <div className="mt-6">
        <AdminList
          kind="videos"
          rows={rows.map((v) => ({
            id: v.id,
            title: v.title,
            subtitle: `${v.isShort ? "Short · " : ""}${formatDate(v.publishedAt)}`,
            visible: v.visible,
            editHref: `/admin/videos/${v.id}`,
            image: youtubeThumb(v.youtubeId),
          }))}
        />
      </div>
      </AdminBody>
    </Shell>
  );
}
