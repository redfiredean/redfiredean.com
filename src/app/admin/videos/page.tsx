import { asc, desc } from "drizzle-orm";
import { AdminBody, AdminTitle } from "@/components/admin/AdminHeader";
import { ListRow, Thumb } from "@/components/admin/ListRow";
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
        description="New YouTube uploads show up here on their own. Hide any you don't want on your site."
      />
      <AdminBody>
      <AddVideo />
      <ul className="mt-6 space-y-3">
        {rows.map((v, i) => (
          <ListRow
            key={v.id}
            kind="videos"
            id={v.id}
            i={i}
            visible={v.visible}
            title={v.title}
            subtitle={`${v.isShort ? "Short · " : ""}${formatDate(v.publishedAt)}`}
            thumb={<Thumb src={youtubeThumb(v.youtubeId)} />}
            editHref={`/admin/videos/${v.id}`}
            first={i === 0}
            last={i === rows.length - 1}
          />
        ))}
      </ul>
      </AdminBody>
    </Shell>
  );
}
