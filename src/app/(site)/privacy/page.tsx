import { hasSection, SITE } from "@/lib/sites";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Stage } from "@/components/Stage";
import { getText } from "@/lib/content";

export const metadata: Metadata = {
  title: "Privacy",
  description: `What ${SITE.domain} knows about you: nothing. No accounts, no sign-ups, no ads and no tracking.`,
  alternates: { canonical: "/privacy" },
};

/* Bump this when the page's facts change (a new service, a form, analytics). */
const UPDATED = "December 10, 2026";

const LINK = "text-accent underline decoration-[color-mix(in_oklab,var(--accent)_40%,transparent)] underline-offset-[3px] hover:decoration-[var(--accent)]";

function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={LINK}>
      {children}
    </a>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="st-item border-sep border-t pt-8">
      <h2 className="text-fg text-[22px] leading-tight font-bold tracking-[-0.01em]">{title}</h2>
      <div className="rf-prose mt-4">{children}</div>
    </section>
  );
}

export default async function PrivacyPage() {
  const text = await getText();
  return (
    <>
      <PageHeader
        width="max-w-[760px]"
        title="Privacy"
        intro="Short version: this site doesn't collect anything about you. No accounts, no sign-ups, no ads and no tracking."
      />
      {/* One centred reading column, the header included. */}
      <Stage as="div" threshold={0.05} className="mx-auto max-w-[760px] px-8 max-md:px-4">
        <div className="space-y-10">
          <Section title="What I collect">
            <p>
              Nothing. There&apos;s nowhere on this site to type your name, email or anything else, and I don&apos;t use
              any tools that watch what you click or where you go.
            </p>
          </Section>

          <Section title="What your browser remembers">
            <p>
              The site plays a crackling fire sound. If you switch it off with the flame button, your browser
              remembers that so it stays off next time. That stays on your device. It never gets sent to me.
            </p>
          </Section>

          <Section title="Other companies that help">
            <p>A few companies help run the site. Like with any website, they can see that someone visited:</p>
            <ul className="text-fg-dim mt-4 list-disc space-y-3 pl-5 text-[15px] leading-relaxed marker:text-[var(--accent)]">
              <li>
                <strong className="text-fg font-semibold">Vercel</strong> hosts the site. Its servers keep short-lived
                logs that include your IP address, which is the number that tells the internet where to send the page.{" "}
                <Out href="https://vercel.com/legal/privacy-policy">Vercel&apos;s privacy policy</Out>
              </li>
              <li>
                <strong className="text-fg font-semibold">YouTube</strong> supplies the video pictures. When you press play
                on a video, YouTube&apos;s own player loads, and YouTube may set cookies from then on.{" "}
                <Out href="https://policies.google.com/privacy">Google&apos;s privacy policy</Out>
              </li>
              {hasSection("/games") && (
                <li>
                  <strong className="text-fg font-semibold">GitHub</strong> is where my games live. Each one loads from
                  GitHub Pages when you press &ldquo;Tap to play&rdquo;.{" "}
                  <Out href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">
                    GitHub&apos;s privacy statement
                  </Out>
                </li>
              )}
            </ul>
          </Section>

          <Section title="Sharing">
            <p>
              The Share button copies a link, or opens your phone&apos;s share menu. Whatever you do with it stays between
              you and whoever you send it to.
            </p>
          </Section>

          <Section title="Kids">
            <p>
              This site is made by a kid, for anyone. It doesn&apos;t ask for or keep any personal information, from kids or
              grown-ups.
            </p>
          </Section>

          <Section title="Questions">
            <p>{text["privacy.contact"]}</p>
          </Section>
          <p className="st-item text-fg-faint text-[13px]">Last updated {UPDATED}.</p>
        </div>
      </Stage>
    </>
  );
}
