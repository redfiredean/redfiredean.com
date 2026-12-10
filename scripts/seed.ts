/**
 * One-time setup: pulls everything from GitHub + YouTube, then gives Dean's
 * existing games proper descriptions and switches them on. Safe to re-run:
 * it only fills rows that still look untouched.
 *
 *   npx tsx --env-file=.env.local scripts/seed.ts
 */
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq } from "drizzle-orm";
import * as schema from "../src/db/schema";

const db = drizzle(neon(process.env.DATABASE_URL!), { schema });
const { games } = schema;

const GAMES: Record<
  string,
  { title: string; description: string; platforms: string[]; visible: boolean }
> = {
  rewind: {
    title: "Rewind: Uncle Dan's Race Against 40",
    description:
      "Built for Uncle Dan's 40th birthday. Grab coffee and pizza to get younger, dodge clocks, grey hairs and flying bills, and keep his age between 10 and 70. Hit 10 and he's young forever.",
    platforms: ["Browser", "iPhone & iPad"],
    visible: true,
  },
  "marble-mayhem": {
    title: "Marble Mayhem",
    description:
      "Thirty levels of throwing marbles at spinning cubes before the clock runs out. Two-finger drag to spin the cubes, tap to throw, and see how few throws you need.",
    platforms: ["Browser", "iPhone & iPad"],
    visible: true,
  },
  "geometry-dash": {
    title: "Geometry Dash Clone",
    description:
      "My take on the jump-the-spikes runner. Tap or hit space to jump, and the speed keeps climbing until you crash.",
    platforms: ["Browser"],
    visible: true,
  },
  "dark-burn": {
    title: "Dark Burn Fight Club",
    description:
      "A two-player shootout where the target is the Dark Burn logo. Grenades blow chunks out of it, bombs fall from the sky, and the last one standing wins. Designed with Devon.",
    platforms: ["Browser"],
    visible: true,
  },
  "game-of-bob": {
    title: "Game of Bob",
    description:
      "Drag Bob through corridors packed with spikes and see how far he gets before he squeaks. Every level gets tighter, and your best distance saves on your device.",
    platforms: ["Browser", "iPhone & iPad"],
    visible: true,
  },
  numbers: {
    title: "Number Guesser",
    description: "I'm thinking of a number between 1 and 100. Guess it in as few tries as you can.",
    platforms: ["Browser"],
    visible: true,
  },
  "the-cave": {
    title: "The Cave",
    description:
      "A text adventure. You wake up underground in total darkness with two supplies of your choosing. Find the way out before the cave finds you.",
    platforms: ["Browser"],
    visible: true,
  },
  "b-day-suprize": {
    title: "Dad's Birthday Scavenger Hunt",
    description: "A birthday scavenger hunt I built for my dad.",
    platforms: ["Browser"],
    visible: false,
  },
  "b-day-suprize-funcle-adam": {
    title: "Funcle Adam's Birthday Scavenger Hunt",
    description: "A birthday scavenger hunt I built for Funcle Adam.",
    platforms: ["Browser"],
    visible: false,
  },
  "sorry-for-real": {
    title: "Sorry! For Real!",
    description: "A card-draw helper for playing Sorry!",
    platforms: ["Browser"],
    visible: false,
  },
};

const ORDER = ["rewind", "marble-mayhem", "geometry-dash", "dark-burn", "game-of-bob", "numbers", "the-cave"];

async function main() {
  const base = process.env.SITE_URL ?? "http://localhost:3000";
  const res = await fetch(`${base}/api/sync`, { method: "POST" });
  console.log("sync:", res.status, await res.text());

  const rows = await db.select().from(games);
  for (const row of rows) {
    const meta = row.repo ? GAMES[row.repo] : undefined;
    if (!meta) continue;
    const untouched = row.updatedAt.getTime() === row.createdAt.getTime();
    if (!untouched) continue;
    const pos = ORDER.indexOf(row.repo!);
    await db
      .update(games)
      .set({
        ...meta,
        position: pos >= 0 ? pos : 100,
        updatedAt: new Date(),
      })
      .where(eq(games.id, row.id));
    console.log("seeded", row.repo);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
