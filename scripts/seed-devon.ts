/**
 * One-time setup for Devon's site: adds an example trick shot challenge so
 * the Trick Shot Challenge page has something on it. Safe to re-run: it skips
 * the challenge if one with the same slug already exists. Devon swaps in his
 * own videos and thumbnail in the admin.
 *
 *   npx tsx --env-file=.env.devon.local scripts/seed-devon.ts
 */
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq } from "drizzle-orm";
import * as schema from "../src/db/schema";

if (process.env.NEXT_PUBLIC_SITE !== "devon") throw new Error("Run this with Devon's env file (.env.devon.local).");

const db = drizzle(neon(process.env.DATABASE_URL!), { schema });
const { challenges } = schema;

const EXAMPLE = {
  slug: "staircase-cup-drop",
  title: "Staircase Cup Drop",
  description:
    "One ping pong ball, a whole flight of stairs, and one cup waiting at the bottom. Toss it from the top step, let it bounce its way down, and watch it drop straight in.\n\nThe stairs do half the work. Every step is a chance for the ball to kick sideways, so the trick is finding the spot where it bounces straight.",
  steps: [
    "Grab a ping pong ball and a plastic cup. A party cup works best.",
    "Put the cup on the floor at the bottom of the stairs, about one step out from the last step.",
    "Stand on the top step, facing down the stairs.",
    "Toss the ball underhand so its first bounce lands three or four steps down.",
    "Watch where it ends up. If it bounces off to one side, move the cup to where it landed and try again.",
    "Keep throwing until it bounces down the steps and drops right in the cup.",
  ],
  rules: [
    "Throw from the top step. Both feet stay on it.",
    "The ball has to hit at least three steps on the way down.",
    "It has to stay in the cup. A bounce-out doesn't count.",
    "Film it from start to finish with no cuts.",
    "Ask a grown-up first, and clear the stairs so nobody trips.",
  ],
};

async function main() {
  const [hit] = await db.select({ id: challenges.id }).from(challenges).where(eq(challenges.slug, EXAMPLE.slug));
  if (hit) return console.log("Example challenge already there. Nothing to do.");
  await db.insert(challenges).values({ ...EXAMPLE, publishedAt: new Date().toISOString().slice(0, 10), position: 0 });
  console.log(`Added “${EXAMPLE.title}”.`);
}

main();
