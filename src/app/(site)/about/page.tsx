/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { FlameMark, GitHubIcon, YouTubeIcon } from "@/components/icons";
import { getGames, getReviews, getText, getVideos } from "@/lib/content";
import { paragraphs } from "@/lib/format";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const [text, games, videos, reviews] = await Promise.all([
    getText(),
    getGames(),
    getVideos(),
    getReviews(),
  ]);
  const photo = text["about.photo"];
  const stats = [
    { n: games.length, label: games.length === 1 ? "Game built" : "Games built", href: "/games" as const },
    { n: videos.length, label: videos.length === 1 ? "Video" : "Videos", href: "/content" as const },
    { n: reviews.length, label: reviews.length === 1 ? "Review" : "Reviews", href: "/reviews" as const },
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 pt-12 sm:px-8 sm:pt-20">
      <p className="eyebrow">Red Fire</p>
      <h1 className="font-display mt-2 text-5xl font-extrabold sm:text-7xl">About</h1>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_22rem] lg:gap-16">
        <div>
          <h2 className="font-display text-3xl font-bold sm:text-4xl">{text["about.title"]}</h2>
          <div className="prose-rf mt-6 max-w-2xl">
            {paragraphs(text["about.body"]).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={text["links.youtube"]} target="_blank" rel="noreferrer" className="btn btn-primary">
              <YouTubeIcon size={20} /> YouTube
            </a>
            <a href={text["links.github"]} target="_blank" rel="noreferrer" className="btn btn-secondary">
              <GitHubIcon size={18} /> GitHub
            </a>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="card relative aspect-square overflow-hidden">
            {photo ? (
              <img src={photo} alt="Dean" className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_70%,color-mix(in_oklab,var(--brand-to)_35%,transparent),transparent_70%)]">
                <FlameMark size={140} />
              </div>
            )}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {stats.map((s) => (
              <Link key={s.label} href={s.href} className="card card-link p-3 text-center">
                <p className="font-display text-fire text-3xl font-extrabold">{s.n}</p>
                <p className="mt-0.5 text-xs text-text-muted">{s.label}</p>
              </Link>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
