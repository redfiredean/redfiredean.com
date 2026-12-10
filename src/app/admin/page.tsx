import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { AdminBody, AdminTitle } from "@/components/admin/AdminHeader";
import { SyncButton } from "@/components/admin/SyncButton";
import { Tiles } from "@/components/admin/Tiles";
import { PencilIcon, PlayIcon, StarIcon, YouTubeIcon } from "@/components/icons";
import { db, games, reviews, videos } from "@/db";
import { requireAdmin } from "@/lib/admin";
import { Shell } from "./Shell";

async function counts() {
  const q = async (t: typeof games | typeof videos | typeof reviews) => {
    const [all] = await db.select({ n: count() }).from(t);
    const [shown] = await db.select({ n: count() }).from(t).where(eq(t.visible, true));
    return { all: all.n, shown: shown.n };
  };
  const [g, v, r] = await Promise.all([q(games), q(videos), q(reviews)]);
  return { g, v, r };
}

export default async function AdminHome() {
  await requireAdmin();
  const { g, v, r } = await counts();

  return (
    <Shell>
      <AdminTitle title="What do you want to change?" />
      <AdminBody>
        <Tiles
          tiles={[
            { href: "/admin/games", title: "Games", sub: `${g.shown} showing · ${g.all - g.shown} hidden`, icon: <PlayIcon /> },
            { href: "/admin/videos", title: "Videos", sub: `${v.shown} showing · ${v.all - v.shown} hidden`, icon: <YouTubeIcon /> },
            { href: "/admin/reviews", title: "Reviews", sub: `${r.all} written`, icon: <StarIcon /> },
            { href: "/admin/words", title: "Words", sub: "Headlines, intros, About page", icon: <PencilIcon /> },
          ]}
        />
        <Link href="/admin/reviews/new" className="rf-btn rf-btn-primary mt-6 w-full">
          <StarIcon /> Write a new review
        </Link>
        <div className="mt-6">
          <SyncButton />
        </div>
      </AdminBody>
    </Shell>
  );
}
