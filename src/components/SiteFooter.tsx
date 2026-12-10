import Link from "next/link";
import { GitHubIcon, YouTubeIcon } from "./icons";
import { Wordmark } from "./SiteHeader";

export function SiteFooter({ youtube, github, tagline }: { youtube: string; github: string; tagline: string }) {
  return (
    <footer className="border-sep relative mt-28 border-t safe-bottom">
      <div className="mx-auto flex max-w-[1100px] flex-col gap-8 px-8 py-12 max-md:px-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-3">
          <Wordmark />
          <p className="text-fg-muted text-[13px]">{tagline}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          {(["/games", "/content", "/reviews", "/about"] as const).map((href) => (
            <Link key={href} href={href} className="rf-btn rf-btn-ghost rf-btn-md capitalize">
              {href.slice(1)}
            </Link>
          ))}
          <a href={youtube} target="_blank" rel="noreferrer" className="rf-btn rf-btn-secondary rf-btn-md ml-2 w-11 px-0" aria-label="YouTube">
            <YouTubeIcon />
          </a>
          <a href={github} target="_blank" rel="noreferrer" className="rf-btn rf-btn-secondary rf-btn-md w-11 px-0" aria-label="GitHub">
            <GitHubIcon />
          </a>
        </div>
      </div>
    </footer>
  );
}
