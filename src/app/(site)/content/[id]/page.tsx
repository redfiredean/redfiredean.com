import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/DetailSkeleton";
import { ArrowLeft, YouTubeIcon } from "@/components/icons";
import { Stage, Words } from "@/components/Stage";
import { getText, getVideo } from "@/lib/content";
import { excerpt, formatDate, paragraphs, youtubeThumb } from "@/lib/format";
import { abs, breadcrumbs, deanPerson, JsonLd } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/content/[id]">): Promise<Metadata> {
  const video = await getVideo((await params).id);
  if (!video) return { title: "Video not found", robots: { index: false } };
  const description = excerpt(video.description || `${video.title}, a video by Red Fire Dean.`, 160);
  return {
    title: video.title,
    description,
    alternates: { canonical: `/content/${video.youtubeId}` },
    openGraph: { title: video.title, description, type: "video.other", images: [youtubeThumb(video.youtubeId)] },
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
  const [video, text] = await Promise.all([getVideo((await params).id), getText()]);
  if (!video) notFound();
  const watchUrl = video.isShort
    ? `https://www.youtube.com/shorts/${video.youtubeId}`
    : `https://www.youtube.com/watch?v=${video.youtubeId}`;

  return (
    <Stage as="article" threshold={0.05} className="mx-auto max-w-[1100px] px-8 pt-10 max-md:px-4 max-md:pt-6">
      <JsonLd
        data={[
          {
            "@type": "VideoObject",
            name: video.title,
            description: video.description || video.title,
            thumbnailUrl: [youtubeThumb(video.youtubeId)],
            uploadDate: (video.publishedAt ?? video.createdAt).toISOString(),
            embedUrl: `https://www.youtube.com/embed/${video.youtubeId}`,
            contentUrl: watchUrl,
            url: abs(`/content/${video.youtubeId}`),
            author: deanPerson({ youtube: text["links.youtube"], github: text["links.github"] }),
          },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Content", path: "/content" },
            { name: video.title, path: `/content/${video.youtubeId}` },
          ]),
        ]}
      />
      <Link href="/content" className="st-eyebrow rf-btn rf-btn-ghost rf-btn-md -ml-4">
        <ArrowLeft /> All videos
      </Link>
      <header className="mt-4 mb-10">
        <p className="rf-eyebrow st-eyebrow">Red Fire Content</p>
        <h1 className="text-fg mt-3 text-[clamp(32px,4.6vw,56px)] leading-[1.06] font-extrabold tracking-[-0.03em] text-balance">
          <Words text={video.title} />
        </h1>
        {video.publishedAt && <p className="st-sub text-fg-muted mt-3 text-[13px]">{formatDate(video.publishedAt)}</p>}
      </header>

      <div className={`st-sub rf-card relative mx-auto overflow-hidden bg-black shadow-card ${video.isShort ? "aspect-[9/16] max-w-sm" : "aspect-video"}`}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?rel=0&modestbranding=1`}
          title={video.title}
          className="absolute inset-0 h-full w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>

      <div className="st-dock mt-6 flex flex-wrap gap-3">
        <a href={watchUrl} target="_blank" rel="noreferrer" className="rf-btn rf-btn-primary">
          <YouTubeIcon /> Watch on YouTube
        </a>
      </div>

      {video.description && (
        <div className="rf-prose st-dock mt-8 max-w-[60ch]">
          {paragraphs(video.description).map((p, i) => (
            <p key={i} className="whitespace-pre-line">
              {p}
            </p>
          ))}
        </div>
      )}
    </Stage>
  );
}
