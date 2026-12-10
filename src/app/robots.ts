import type { MetadataRoute } from "next";
import { abs } from "@/lib/seo";

/** Everyone's welcome, AI answer engines included; only the admin and the API are off limits. */
export default function robots(): MetadataRoute.Robots {
  const disallow = ["/admin", "/api/"];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      {
        userAgent: ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended", "Applebot-Extended", "Bingbot"],
        allow: "/",
        disallow,
      },
    ],
    sitemap: abs("/sitemap.xml"),
    host: abs("/"),
  };
}
