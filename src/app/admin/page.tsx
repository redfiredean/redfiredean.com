import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { AdminBody, AdminTitle } from "@/components/admin/AdminHeader";
import { SyncButton } from "@/components/admin/SyncButton";
import { Tiles } from "@/components/admin/Tiles";
import { ChallengeIcon, PencilIcon, PlayIcon, PlusIcon, StarIcon, YouTubeIcon } from "@/components/icons";
import { challenges, db, games, reviews, videos } from "@/db";
import { requireAdmin } from "@/lib/admin";
import { SITE } from "@/lib/sites";
import { Shell } from "./Shell";

const q = async (t: typeof games | typeof videos | typeof reviews | typeof challenges) => {
  const [all] = await db.select({ n: count() }).from(t);
  const [shown] = await db.select({ n: count() }).from(t).where(eq(t.visible, true));
  return { all: all.n, shown: shown.n };
};

export default async function AdminHome() {
  await requireAdmin();
  return SITE.id === "devon" ? <DevonHome /> : <DeanHome />;
}

const WORDS = { href: "/admin/words", title: "Words", sub: "Headlines, intros, About page", icon: <PencilIcon /> } as const;

async function DevonHome() {
  const [c, v] = await Promise.all([q(challenges), q(videos)]);
  return (
    <Shell>
      <AdminTitle title="What do you want to change?" />
      <AdminBody>
        <Tiles
          tiles={[
            { href: "/admin/challenges", title: "Trick Shot Challenge", sub: `${c.shown} showing · ${c.all - c.shown} hidden`, icon: <ChallengeIcon /> },
            { href: "/admin/videos", title: "Videos", sub: `${v.shown} showing · ${v.all - v.shown} hidden`, icon: <YouTubeIcon /> },
            WORDS,
          ]}
        />
        <Link href="/admin/challenges/new" className="rf-btn rf-btn-primary mt-6 w-full">
          <PlusIcon /> Add a new trick shot
        </Link>
        <div className="mt-6">
          <SyncButton />
        </div>
      </AdminBody>
    </Shell>
  );
}

async function DeanHome() {
  const [g, v, r] = await Promise.all([q(games), q(videos), q(reviews)]);

  return (
    <Shell>
      <AdminTitle title="What do you want to change?" />
      <AdminBody>
        <Tiles
          tiles={[
            { href: "/admin/games", title: "Games", sub: `${g.shown} showing · ${g.all - g.shown} hidden`, icon: <PlayIcon /> },
            { href: "/admin/videos", title: "Videos", sub: `${v.shown} showing · ${v.all - v.shown} hidden`, icon: <YouTubeIcon /> },
            { href: "/admin/reviews", title: "Reviews", sub: `${r.all} written`, icon: <StarIcon /> },
            WORDS,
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
