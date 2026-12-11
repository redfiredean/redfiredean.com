import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/DetailSkeleton";
import { VideoBody, watchUrl } from "@/components/details";
import { ArrowLeft } from "@/components/icons";
import { Stage, Words } from "@/components/Stage";
import { getText, getVideo } from "@/lib/content";
import { excerpt, youtubeThumb } from "@/lib/format";
import { abs, breadcrumbs, sitePerson, JsonLd } from "@/lib/seo";
import { SITE } from "@/lib/sites";

export async function generateMetadata({ params }: PageProps<"/content/[id]">): Promise<Metadata> {
  const video = await getVideo((await params).id);
  if (!video) return { title: "Video not found", robots: { index: false } };
  const description = excerpt(video.description || `${video.title}, a video by ${SITE.name}.`, 160);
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
            contentUrl: watchUrl(video),
            url: abs(`/content/${video.youtubeId}`),
            author: sitePerson({ youtube: text["links.youtube"], github: text["links.github"] }),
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
        <p className="rf-eyebrow st-eyebrow">{SITE.first} Content</p>
        <h1 className="text-fg mt-3 text-[clamp(32px,4.6vw,56px)] leading-[1.06] font-extrabold tracking-[-0.03em] text-balance">
          <Words text={video.title} />
        </h1>
      </header>

      <VideoBody video={video} />
    </Stage>
  );
}
