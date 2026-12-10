import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SyncBeacon } from "@/components/SyncBeacon";
import { getText } from "@/lib/content";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const text = await getText();
  return (
    <>
      <div className="atmos" aria-hidden />
      <SiteHeader youtube={text["links.youtube"]} />
      <main className="relative z-10 flex-1">{children}</main>
      <SiteFooter
        youtube={text["links.youtube"]}
        github={text["links.github"]}
        tagline={text["footer.tagline"]}
      />
      <SyncBeacon />
    </>
  );
}
