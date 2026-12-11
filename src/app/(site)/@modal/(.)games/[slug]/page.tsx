import { GameBody, gamePath } from "@/components/details";
import { ModalBody, ModalToolbar } from "@/components/Modal";
import { Stage } from "@/components/Stage";
import { getGames } from "@/lib/content";
import { neighbours } from "@/lib/neighbours";
import { hasSection } from "@/lib/sites";

/* Built ahead of time so next/previous can prefetch the whole item and swap
   instantly. A game added later builds on its first visit. Cache Components
   needs at least one param, hence the stand-in when there are none. */
/* The whole modal depends on which item it is, so there's no shared shell to
   show early. Letting the route block keeps the current item on screen until
   the next one is ready: next/previous swap with no loading flash. */
export const instant = false;

export async function generateStaticParams() {
  if (!hasSection("/games")) return [{ slug: "none" }];
  const games = await getGames();
  return games.length ? games.map((g) => ({ slug: g.slug })) : [{ slug: "none" }];
}

export default async function GameModal({ params }: PageProps<"/games/[slug]">) {
  const { slug } = await params;
  const games = hasSection("/games") ? await getGames() : [];
  const game = games.find((g) => g.slug === slug);
  // Nothing to show (a hidden item, or the build's "none" placeholder when a
  // list is empty, or a section this site doesn't have): no modal.
  if (!game) return null;
  const nav = neighbours(games, (g) => g.id === game.id, (g) => ({ href: gamePath(g), title: g.title }));

  return (
    <>
      <ModalToolbar kind="games" title={game.title} path={gamePath(game)} {...nav} />
      <ModalBody>
        <Stage as="article" threshold={0.01} className="p-8 max-md:p-4">
          <h2 className="text-fg st-eyebrow mb-6 text-[clamp(28px,3.6vw,44px)] leading-[1.06] font-extrabold tracking-[-0.03em] text-balance">
            {game.title}
          </h2>
          <GameBody game={game} share={false} />
        </Stage>
      </ModalBody>
    </>
  );
}
