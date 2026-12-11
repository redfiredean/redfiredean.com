import { VideoBody, videoPath } from "@/components/details";
import { ModalBody, ModalToolbar } from "@/components/Modal";
import { Stage } from "@/components/Stage";
import { getVideos, pageOrder } from "@/lib/content";
import { neighbours } from "@/lib/neighbours";

/* Built ahead of time so next/previous can prefetch and swap instantly. */
/* The whole modal depends on which item it is, so there's no shared shell to
   show early. Letting the route block keeps the current item on screen until
   the next one is ready: next/previous swap with no loading flash. */
export const instant = false;

export async function generateStaticParams() {
  const videos = await getVideos();
  return videos.length ? videos.map((v) => ({ id: v.youtubeId })) : [{ id: "none" }];
}

export default async function VideoModal({ params }: PageProps<"/content/[id]">) {
  const { id } = await params;
  // In the Content page's order (shelf by shelf), so next/previous follow it.
  const videos = pageOrder(await getVideos());
  const video = videos.find((v) => v.youtubeId === id);
  // Nothing to show (a hidden item, or the build's "none" placeholder when a
  // list is empty, or a section this site doesn't have): no modal.
  if (!video) return null;
  const nav = neighbours(videos, (v) => v.id === video.id, (v) => ({ href: videoPath(v), title: v.title }));

  return (
    <>
      <ModalToolbar kind="content" title={video.title} path={videoPath(video)} {...nav} />
      <ModalBody>
        <Stage as="article" threshold={0.01} className="p-8 max-md:p-4">
          <h2 className="text-fg st-eyebrow mb-6 text-[clamp(24px,3vw,36px)] leading-[1.1] font-extrabold tracking-[-0.03em] text-balance">
            {video.title}
          </h2>
          <VideoBody video={video} share={false} />
        </Stage>
      </ModalBody>
    </>
  );
}
