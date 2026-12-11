import type { Metadata } from "next";
import { CardGrid, EmptyState, VideoCard } from "@/components/cards";
import { YouTubeIcon } from "@/components/icons";
import { PageHeader } from "@/components/PageHeader";
import { Stage, Words } from "@/components/Stage";
import { abs, JsonLd } from "@/lib/seo";
import { getText, getVideos, pageOrder, shelve } from "@/lib/content";
import { SITE } from "@/lib/sites";

export const metadata: Metadata = {
  title: "Content",
  description:
    SITE.id === "devon"
      ? "Devon's YouTube videos: trick shots and gaming."
      : "Dean's YouTube videos: gameplay, first looks and the games everyone's talking about.",
  alternates: { canonical: "/content" },
};

export default async function ContentPage() {
  const [text, videos] = await Promise.all([getText(), getVideos()]);
  const shelves = shelve(videos);
  return (
    <>
      <JsonLd
        data={{
          "@type": "ItemList",
          name: `${SITE.name}'s videos`,
          itemListElement: pageOrder(videos).map((x, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/content/${x.youtubeId}`), name: x.title })),
        }}
      />
      <PageHeader section="/content" title="Content" intro={text["content.intro"]}>
        <a href={text["links.youtube"]} target="_blank" rel="noreferrer" className="rf-btn rf-btn-primary">
          <YouTubeIcon /> Subscribe on YouTube
        </a>
      </PageHeader>
      {shelves.length ? (
        shelves.map((shelf) => (
          <section key={shelf.key} className={`mx-auto max-w-[1100px] px-8 max-md:px-4 ${shelf.title ? "pb-14 last:pb-0 max-md:pb-10 max-md:last:pb-0" : ""}`}>
            {/* A site with playlists gets a heading per shelf; Dean's one grid has none. */}
            {shelf.title && (
              <Stage as="div" threshold={0.5} className="mb-7">
                <h2 className="text-fg text-[38px] leading-[1.1] font-bold tracking-[-0.02em] max-md:text-[30px]">
                  <Words text={shelf.title} />
                </h2>
              </Stage>
            )}
            <CardGrid>
              {shelf.videos.map((v, i) => (
                <VideoCard key={v.id} video={v} i={i % 6} />
              ))}
            </CardGrid>
          </section>
        ))
      ) : (
        <section className="mx-auto max-w-[1100px] px-8 max-md:px-4">
          <EmptyState>Videos are on the way.</EmptyState>
        </section>
      )}
    </>
  );
}
