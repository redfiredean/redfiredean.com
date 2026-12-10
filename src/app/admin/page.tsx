import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { SyncButton } from "@/components/admin/SyncButton";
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
  const tiles = [
    { href: "/admin/games", emoji: "🎮", title: "Games", sub: `${g.shown} showing · ${g.all - g.shown} hidden` },
    { href: "/admin/videos", emoji: "🎬", title: "Videos", sub: `${v.shown} showing · ${v.all - v.shown} hidden` },
    { href: "/admin/reviews", emoji: "⭐", title: "Reviews", sub: `${r.all} written` },
    { href: "/admin/words", emoji: "✏️", title: "Words", sub: "Headlines, intros, About page" },
  ] as const;

  return (
    <Shell>
      <p className="eyebrow">Red Fire</p>
      <h1 className="font-display mt-1 text-4xl font-extrabold">What do you want to change?</h1>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {tiles.map((t) => (
          <Link key={t.href} href={t.href} className="card card-link flex items-center gap-4 p-5">
            <span className="grid size-16 shrink-0 place-items-center rounded-card bg-wash-3 text-4xl">{t.emoji}</span>
            <span>
              <span className="font-display block text-2xl font-extrabold">{t.title}</span>
              <span className="text-sm text-text-muted">{t.sub}</span>
            </span>
          </Link>
        ))}
      </div>

      <Link href="/admin/reviews/new" className="btn btn-primary mt-6 min-h-14 w-full text-lg">
        ⭐ Write a new review
      </Link>

      <div className="mt-6">
        <SyncButton />
      </div>
    </Shell>
  );
}
