import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/DetailSkeleton";
import { ArrowLeft, YouTubeIcon } from "@/components/icons";
import { getVideo } from "@/lib/content";
import { excerpt, formatDate, paragraphs, youtubeThumb } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/content/[id]">): Promise<Metadata> {
  const video = await getVideo((await params).id);
  if (!video) return { title: "Video not found" };
  return {
    title: video.title,
    description: excerpt(video.description || video.title, 160),
    openGraph: { images: [youtubeThumb(video.youtubeId)] },
  };
}

export default function VideoPage({ params }: PageProps<"/content/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <VideoDetail params={params} />
    </Suspense>
  );
}

async function VideoDetail({ params }: { params: Promise<{ id: string }> }) {
  const video = await getVideo((await params).id);
  if (!video) notFound();
  const watchUrl = video.isShort
    ? `https://www.youtube.com/shorts/${video.youtubeId}`
    : `https://www.youtube.com/watch?v=${video.youtubeId}`;

  return (
    <article className="mx-auto max-w-5xl px-5 pt-8 sm:px-8 sm:pt-12">
      <Link href="/content" className="btn btn-ghost -ml-3 text-sm">
        <ArrowLeft size={16} /> All videos
      </Link>
      <header className="mt-4 mb-8">
        <p className="eyebrow">Red Fire Content</p>
        <h1 className="font-display mt-2 text-3xl font-extrabold sm:text-5xl">{video.title}</h1>
        {video.publishedAt && (
          <p className="mt-3 text-sm text-text-muted">{formatDate(video.publishedAt)}</p>
        )}
      </header>

      <div
        className={`card relative mx-auto overflow-hidden bg-black shadow-[var(--shadow-card)] ${
          video.isShort ? "aspect-[9/16] max-w-sm" : "aspect-video"
        }`}
      >
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?rel=0&modestbranding=1`}
          title={video.title}
          className="absolute inset-0 h-full w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <a href={watchUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
          <YouTubeIcon size={20} /> Watch on YouTube
        </a>
      </div>

      {video.description && (
        <div className="prose-rf mt-8 max-w-2xl">
          {paragraphs(video.description).map((p, i) => (
            <p key={i} className="whitespace-pre-line">
              {p}
            </p>
          ))}
        </div>
      )}
    </article>
  );
}
