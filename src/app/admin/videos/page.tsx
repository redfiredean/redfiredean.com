import { asc, desc } from "drizzle-orm";
import { AdminBody, AdminTitle } from "@/components/admin/AdminHeader";
import { AdminList } from "@/components/admin/AdminList";
import { db, videos } from "@/db";
import { requireAdmin } from "@/lib/admin";
import { formatDate, youtubeThumb } from "@/lib/format";
import { SITE } from "@/lib/sites";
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
        description={
          SITE.shelves.length
            ? "New YouTube uploads show up here on their own. Put a video in your Trick Shots or Games playlist on YouTube and it lands on that shelf. Drag to change the order, and hide any you don't want on your site."
            : "New YouTube uploads show up here on their own. Drag to change the order, and hide any you don't want on your site."
        }
      />
      <AdminBody>
      <AddVideo />
      <div className="mt-6">
        <AdminList
          kind="videos"
          rows={rows.map((v) => ({
            id: v.id,
            title: v.title,
            subtitle: [
              SITE.shelves.length ? (SITE.shelves.find((s) => s.key === v.shelf)?.title ?? "No shelf") : null,
              v.isShort ? "Short" : null,
              formatDate(v.publishedAt),
            ]
              .filter(Boolean)
              .join(" · "),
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
