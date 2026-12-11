/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { AboutIcon, FlameMark, GitHubIcon, YouTubeIcon } from "@/components/icons";
import { Stage, Words } from "@/components/Stage";
import { getChallenges, getGames, getReviews, getText, getVideos } from "@/lib/content";
import { paragraphs } from "@/lib/format";
import { hasSection, SITE } from "@/lib/sites";

export const metadata: Metadata = {
  title: "About",
  description:
    SITE.id === "devon"
      ? "Who Blue Fire Devon is: a young trick shot maker and YouTuber."
      : "Who Red Fire Dean is: a young game developer and YouTuber.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const [text, games, videos, reviews, challenges] = await Promise.all([
    getText(),
    hasSection("/games") ? getGames() : [],
    getVideos(),
    hasSection("/reviews") ? getReviews() : [],
    hasSection("/challenges") ? getChallenges() : [],
  ]);
  const photo = text["about.photo"];
  const shelfCount = (key: string) => videos.filter((v) => v.shelf === key).length;
  const stats =
    SITE.id === "devon"
      ? [
          { n: challenges.length, label: challenges.length === 1 ? "Challenge" : "Challenges", href: "/challenges" as const },
          { n: shelfCount("trick-shots"), label: "Trick shots", href: "/content" as const },
          { n: shelfCount("games"), label: "Game videos", href: "/content" as const },
        ]
      : [
          { n: games.length, label: games.length === 1 ? "Game built" : "Games built", href: "/games" as const },
          { n: videos.length, label: videos.length === 1 ? "Video" : "Videos", href: "/content" as const },
          { n: reviews.length, label: reviews.length === 1 ? "Review" : "Reviews", href: "/reviews" as const },
        ];

  return (
    <Stage className="mx-auto max-w-[1100px] px-8 pt-20 max-md:px-4 max-md:pt-12">
      <p className="st-eyebrow flex items-center gap-2 [--icon-accent-o:1] [--icon-accent:var(--accent)]">
        <AboutIcon size={18} className="text-fg-muted" />
        <span className="rf-eyebrow">{SITE.first}</span>
      </p>
      <h1 className="rf-display text-fg mt-3">
        <Words text="About" />
      </h1>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_22rem] lg:gap-16">
        <div className="st-sub">
          <h2 className="text-fg text-[38px] leading-[1.1] font-bold tracking-[-0.02em] max-md:text-[30px]">
            {text["about.title"]}
          </h2>
          <div className="rf-prose mt-6 max-w-[60ch]">
            {paragraphs(text["about.body"]).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={text["links.youtube"]} target="_blank" rel="noreferrer" className="rf-btn rf-btn-primary">
              <YouTubeIcon /> YouTube
            </a>
            {text["links.github"] && (
              <a href={text["links.github"]} target="_blank" rel="noreferrer" className="rf-btn rf-btn-secondary">
                <GitHubIcon /> GitHub
              </a>
            )}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rf-card st-item relative aspect-square overflow-hidden shadow-card" style={{ "--st-base": "500ms" } as CSSProperties}>
            {photo ? (
              <img src={photo} alt={SITE.kid} className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_75%,color-mix(in_oklab,var(--brand-to)_35%,transparent),transparent_70%)]">
                <FlameMark size={140} />
              </div>
            )}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {stats.map((s, i) => (
              <Link
                key={s.label}
                href={s.href}
                className="rf-card rf-card-link st-item p-3 text-center"
                style={{ "--st-base": "640ms", "--i": i } as CSSProperties}
              >
                <p className="rf-eyebrow mx-auto text-[30px] tracking-[-0.02em] font-extrabold normal-case">{s.n}</p>
                <p className="text-fg-muted mt-0.5 text-[11px]">{s.label}</p>
              </Link>
            ))}
          </div>
        </aside>
      </div>
    </Stage>
  );
}
