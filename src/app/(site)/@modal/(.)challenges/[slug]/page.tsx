import { ChallengeBody, challengePath } from "@/components/details";
import { ModalBody, ModalToolbar } from "@/components/Modal";
import { Stage } from "@/components/Stage";
import { getChallenges } from "@/lib/content";
import { neighbours } from "@/lib/neighbours";
import { hasSection } from "@/lib/sites";

/* Built ahead of time so next/previous can prefetch and swap instantly. Letting
   the route block keeps the current item on screen until the next one is ready. */
export const instant = false;

export async function generateStaticParams() {
  const challenges = hasSection("/challenges") ? await getChallenges() : [];
  return challenges.length ? challenges.map((c) => ({ slug: c.slug })) : [{ slug: "none" }];
}

export default async function ChallengeModal({ params }: PageProps<"/challenges/[slug]">) {
  const { slug } = await params;
  const challenges = hasSection("/challenges") ? await getChallenges() : [];
  const challenge = challenges.find((c) => c.slug === slug);
  // Nothing to show (a hidden item, or the build's "none" placeholder when a
  // list is empty, or a section this site doesn't have): no modal.
  if (!challenge) return null;
  const nav = neighbours(challenges, (c) => c.id === challenge.id, (c) => ({ href: challengePath(c), title: c.title }));

  return (
    <>
      <ModalToolbar kind="challenges" title={challenge.title} path={challengePath(challenge)} {...nav} />
      <ModalBody>
        <Stage as="article" threshold={0.01} className="p-8 max-md:p-4">
          <h2 className="text-fg st-eyebrow mb-6 text-[clamp(24px,3vw,36px)] leading-[1.1] font-extrabold tracking-[-0.03em] text-balance">
            {challenge.title}
          </h2>
          <ChallengeBody challenge={challenge} share={false} />
        </Stage>
      </ModalBody>
    </>
  );
}
