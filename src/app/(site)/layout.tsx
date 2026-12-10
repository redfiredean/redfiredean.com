import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { HomeGround } from "@/components/HomeGround";
import { SyncBeacon } from "@/components/SyncBeacon";
import { getText } from "@/lib/content";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const text = await getText();
  return (
    <>
      {/* ScreenSpace's home ground: solid ground → smoke → pinhole dot grid. */}
      <HomeGround />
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
