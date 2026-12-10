import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SmokeBackground } from "@/components/smoke-background";
import { SyncBeacon } from "@/components/SyncBeacon";
import { getText } from "@/lib/content";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const text = await getText();
  return (
    <>
      {/* The -2 slot of the signature background: the cursor (or a finger)
          paints fire through the dot grid. */}
      <SmokeBackground />
      <SiteHeader youtube={text["links.youtube"]} />
      <main className="relative flex-1">{children}</main>
      <SiteFooter
        youtube={text["links.youtube"]}
        github={text["links.github"]}
        tagline={text["footer.tagline"]}
      />
      <SyncBeacon />
    </>
  );
}
