import type { Metadata } from "next";
import { CardGrid, EmptyState, VideoCard } from "@/components/cards";
import { YouTubeIcon } from "@/components/icons";
import { PageHeader } from "@/components/PageHeader";
import { abs, JsonLd } from "@/lib/seo";
import { getText, getVideos } from "@/lib/content";

export const metadata: Metadata = {
  title: "Content",
  description: "Dean's YouTube videos: gameplay, first looks and the games everyone's talking about.",
  alternates: { canonical: "/content" },
};

export default async function ContentPage() {
  const [text, videos] = await Promise.all([getText(), getVideos()]);
  return (
    <>
      <JsonLd
        data={{
          "@type": "ItemList",
          name: "Red Fire Dean's videos",
          itemListElement: videos.map((x, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/content/${x.youtubeId}`), name: x.title })),
        }}
      />
      <PageHeader section="/content" title="Content" intro={text["content.intro"]}>
        <a href={text["links.youtube"]} target="_blank" rel="noreferrer" className="rf-btn rf-btn-primary">
          <YouTubeIcon /> Subscribe on YouTube
        </a>
      </PageHeader>
      <section className="mx-auto max-w-[1100px] px-8 max-md:px-4">
        {videos.length ? (
          <CardGrid>
            {videos.map((v, i) => (
              <VideoCard key={v.id} video={v} i={i % 6} />
            ))}
          </CardGrid>
        ) : (
          <EmptyState>Videos are on the way.</EmptyState>
        )}
      </section>
    </>
  );
}
