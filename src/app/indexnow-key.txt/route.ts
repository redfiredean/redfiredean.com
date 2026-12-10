/** The IndexNow key file: proves to Bing that pings from this site are ours. */
export function GET() {
  return new Response(process.env.INDEXNOW_KEY ?? "", { headers: { "Content-Type": "text/plain" } });
}
