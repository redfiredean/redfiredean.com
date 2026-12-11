import Link from "next/link";
import { SECTION_LABELS, SITE } from "@/lib/sites";
import { GitHubIcon, SECTION_ICONS, YouTubeIcon } from "./icons";
import { FireBand } from "./FireBand";
import { Wordmark } from "./SiteHeader";

export function SiteFooter({ youtube, github, tagline }: { youtube: string; github?: string; tagline: string }) {
  return (
    <footer className="border-sep relative isolate mt-28 overflow-hidden border-t safe-bottom">
      {/* The nav's fire, licking up from the very bottom of the page. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40">
        <FireBand pace={1.5} />
      </div>
      <div className="mx-auto flex max-w-[1100px] flex-col gap-8 px-8 py-[22px] max-md:px-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-3">
          <Wordmark />
          <p className="text-fg-muted text-[13px]">{tagline}</p>
          <Link href="/privacy" className="text-fg-faint hover:text-fg-muted text-[12px] transition-colors">
            Privacy
          </Link>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          {SITE.nav.map((href) => {
            const Icon = SECTION_ICONS[href];
            return (
              <Link
                key={href}
                href={href}
                className="rf-btn rf-btn-ghost rf-btn-md rf-smoke-host hover:[--icon-accent-o:1] hover:[--icon-accent:var(--accent)]"
              >
                <Icon size={16} />
                {SECTION_LABELS[href]}
              </Link>
            );
          })}
          <a href={youtube} target="_blank" rel="noreferrer" className="rf-btn rf-btn-secondary rf-btn-md rf-smoke-host ml-2 w-11 px-0" aria-label="YouTube">
            <YouTubeIcon />
          </a>
          {github && (
            <a href={github} target="_blank" rel="noreferrer" className="rf-btn rf-btn-secondary rf-btn-md rf-smoke-host w-11 px-0" aria-label="GitHub">
              <GitHubIcon />
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
