import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { HomeGround } from "@/components/HomeGround";
import { SyncBeacon } from "@/components/SyncBeacon";
import { CardSmoke } from "@/components/CardSmoke";
import { getText } from "@/lib/content";

export default async function SiteLayout({ children, modal }: LayoutProps<"/">) {
  const text = await getText();
  return (
    <>
      {/* ScreenSpace's home ground: solid ground → smoke → pinhole dot grid. */}
      <HomeGround />
      {/* At least a screen tall, with main stretching, so a short page
          (one review, say) still puts the footer at the bottom. */}
      <div className="flex min-h-svh flex-col">
        <SiteHeader youtube={text["links.youtube"]} />
        <main className="relative flex-1">{children}</main>
        <SiteFooter
          youtube={text["links.youtube"]}
          github={text["links.github"]}
          tagline={text["footer.tagline"]}
        />
      </div>
      {/* A game, video or review opened from a list (see @modal). */}
      {modal}
      <SyncBeacon />
      <CardSmoke />
    </>
  );
}
