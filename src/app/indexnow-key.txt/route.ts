import { INDEXNOW_KEY } from "@/lib/seo";

/** The IndexNow key file: proves to Bing that pings from this site are ours. */
export function GET() {
  return new Response(INDEXNOW_KEY, { headers: { "Content-Type": "text/plain" } });
}
