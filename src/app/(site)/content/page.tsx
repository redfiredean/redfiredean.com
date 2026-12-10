import type { Metadata } from "next";
import { EmptyState, VideoCard } from "@/components/cards";
import { YouTubeIcon } from "@/components/icons";
import { PageHeader } from "@/components/PageHeader";
import { getText, getVideos } from "@/lib/content";

export const metadata: Metadata = { title: "Content" };

export default async function ContentPage() {
  const [text, videos] = await Promise.all([getText(), getVideos()]);
  return (
    <>
      <PageHeader title="Content" intro={text["content.intro"]}>
        <a
          href={text["links.youtube"]}
          target="_blank"
          rel="noreferrer"
          className="btn btn-primary mt-7"
        >
          <YouTubeIcon size={20} /> Subscribe on YouTube
        </a>
      </PageHeader>
      <section className="mx-auto max-w-6xl px-5 sm:px-8">
        {videos.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((v) => (
              <VideoCard key={v.id} video={v} />
            ))}
          </div>
        ) : (
          <EmptyState>Videos are on the way.</EmptyState>
        )}
      </section>
    </>
  );
}
