import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { challengeCover } from "@/components/cards";
import { DetailSkeleton } from "@/components/DetailSkeleton";
import { ChallengeBody } from "@/components/details";
import { ArrowLeft } from "@/components/icons";
import { Stage, Words } from "@/components/Stage";
import { getChallenge, getText } from "@/lib/content";
import { excerpt } from "@/lib/format";
import { abs, breadcrumbs, JsonLd, sitePerson } from "@/lib/seo";
import { hasSection, SITE } from "@/lib/sites";

export async function generateMetadata({ params }: PageProps<"/challenges/[slug]">): Promise<Metadata> {
  const challenge = hasSection("/challenges") ? await getChallenge((await params).slug) : null;
  if (!challenge) return { title: "Challenge not found", robots: { index: false } };
  const description = excerpt(challenge.description || `${challenge.title}, a trick shot challenge from ${SITE.name}.`, 160);
  const image = challengeCover(challenge);
  return {
    title: challenge.title,
    description,
    alternates: { canonical: `/challenges/${challenge.slug}` },
    openGraph: { title: challenge.title, description, type: "article", images: image ? [image] : undefined },
  };
}

export default function ChallengePage({ params }: PageProps<"/challenges/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <ChallengeDetail params={params} />
    </Suspense>
  );
}

async function ChallengeDetail({ params }: { params: Promise<{ slug: string }> }) {
  if (!hasSection("/challenges")) notFound();
  const [challenge, text] = await Promise.all([getChallenge((await params).slug), getText()]);
  if (!challenge) notFound();
  const image = challengeCover(challenge);

  return (
    <Stage as="article" threshold={0.05} className="mx-auto max-w-[1100px] px-8 pt-10 max-md:px-4 max-md:pt-6">
      <JsonLd
        data={[
          {
            // A how-to: schema.org's shape for "here's how to do this, step by step".
            "@type": "HowTo",
            name: challenge.title,
            description: challenge.description || challenge.title,
            url: abs(`/challenges/${challenge.slug}`),
            image: image ?? undefined,
            author: sitePerson({ youtube: text["links.youtube"], github: text["links.github"] }),
            step: challenge.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, text: s })),
            video: challenge.howtoVideo
              ? {
                  "@type": "VideoObject",
                  name: `How to set up ${challenge.title}`,
                  thumbnailUrl: [`https://i.ytimg.com/vi/${challenge.howtoVideo}/hqdefault.jpg`],
                  embedUrl: `https://www.youtube.com/embed/${challenge.howtoVideo}`,
                  uploadDate: challenge.createdAt.toISOString(),
                }
              : undefined,
          },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Trick Shot Challenge", path: "/challenges" },
            { name: challenge.title, path: `/challenges/${challenge.slug}` },
          ]),
        ]}
      />
      <Link href="/challenges" className="st-eyebrow rf-btn rf-btn-ghost rf-btn-md -ml-4">
        <ArrowLeft /> All challenges
      </Link>
      <header className="mt-4 mb-10">
        <p className="rf-eyebrow st-eyebrow">Trick Shot Challenge</p>
        <h1 className="text-fg mt-3 text-[clamp(32px,4.6vw,56px)] leading-[1.06] font-extrabold tracking-[-0.03em] text-balance">
          <Words text={challenge.title} />
        </h1>
      </header>

      <ChallengeBody challenge={challenge} />
    </Stage>
  );
}
