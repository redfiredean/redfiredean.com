/**
 * Structured data (schema.org JSON-LD). Search engines read it for rich
 * results, and answer engines (ChatGPT, Perplexity, Google's AI answers) read
 * it to know exactly what a page is: a game Dean made, a video, a review with
 * a star rating. Every value comes from the database, so it updates itself.
 */
export const SITE_URL = "https://redfiredean.com";
export const SITE_NAME = "Red Fire Dean";

/** IndexNow key. Public by design: it is served at /indexnow-key.txt so Bing can check pings are ours. */
export const INDEXNOW_KEY = "4551f27e5a44803d6a8fb2eb7069c07c";

export function abs(path: string) {
  return path.startsWith("http") ? path : `${SITE_URL}${path}`;
}

export function deanPerson(links: { youtube: string; github: string }) {
  return {
    "@type": "Person",
    "@id": `${SITE_URL}/#dean`,
    name: "Dean",
    alternateName: "Red Fire Dean",
    url: SITE_URL,
    sameAs: [links.youtube, links.github].filter(Boolean),
    knowsAbout: ["Game development", "HTML5 games", "Video games"],
  };
}

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  };
}

/** Renders one or more JSON-LD objects. `<` is escaped so text can't break out. */
export function JsonLd({ data }: { data: object | object[] }) {
  const graph = Array.isArray(data) ? data : [data];
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
