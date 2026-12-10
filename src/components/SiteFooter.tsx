import Link from "next/link";
import { GitHubIcon, YouTubeIcon } from "./icons";
import { Wordmark } from "./SiteHeader";

export function SiteFooter({
  youtube,
  github,
  tagline,
}: {
  youtube: string;
  github: string;
  tagline: string;
}) {
  return (
    <footer className="relative z-10 mt-24 border-t-[0.5px] border-edge safe-bottom">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="space-y-3">
          <Wordmark />
          <p className="text-sm text-text-muted">{tagline}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/games" className="btn btn-ghost text-sm">Games</Link>
          <Link href="/content" className="btn btn-ghost text-sm">Content</Link>
          <Link href="/reviews" className="btn btn-ghost text-sm">Reviews</Link>
          <Link href="/about" className="btn btn-ghost text-sm">About</Link>
          <a href={youtube} target="_blank" rel="noreferrer" className="btn btn-secondary px-3" aria-label="YouTube">
            <YouTubeIcon />
          </a>
          <a href={github} target="_blank" rel="noreferrer" className="btn btn-secondary px-3" aria-label="GitHub">
            <GitHubIcon />
          </a>
        </div>
      </div>
    </footer>
  );
}
