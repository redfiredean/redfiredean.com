import { revalidateTag } from "next/cache";
import { after } from "next/server";
import { pingIndexNow } from "@/lib/indexnow";
import { CONTENT_TAG } from "@/lib/content";
import { changed, changedPaths, runSync } from "@/lib/sync";

/**
 * POST: fired by the site's background beacon and by the /publish-game skill.
 *   Throttled to one real run a minute, so it's safe to leave public.
 * GET:  the daily Vercel cron (authorized with CRON_SECRET), which forces a run.
 */
export async function POST() {
  const result = await runSync();
  if (changed(result)) {
    revalidateTag(CONTENT_TAG, { expire: 0 });
    after(() => pingIndexNow(changedPaths(result)));
  }
  return Response.json(result);
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const result = await runSync({ force: true });
  if (changed(result)) {
    revalidateTag(CONTENT_TAG, { expire: 0 });
    after(() => pingIndexNow(changedPaths(result)));
  }
  return Response.json(result);
}
