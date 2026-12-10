/* VENDORED from screenspace-ai@8a4140d4 – do not edit here. Change it upstream, then run `pnpm kit:sync`. */
import type { Transition, Variants } from "motion/react";

/**
 * Motion is not decoration here — every state change animates, and the curve
 * carries meaning. These configs are the JS half of the two `linear()` springs
 * in tokens.css; CSS transitions use those, Motion components use these, and
 * they are tuned to read as the same movement.
 *
 * Reach for a duration only for pure opacity. Anything that moves uses a
 * spring, so it settles rather than stopping.
 */

/** The house spring. Overshoots a hair before settling — matches `--spring`. */
export const spring: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 30,
  mass: 0.9,
};

/** No overshoot. For anything large, or where a bounce would read as sloppy. */
export const springSoft: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 34,
  mass: 1,
};

/** Overlays and boxes rising — the one spring-ish bezier, as `--ease-rise`. */
export const rise: Transition = {
  duration: 0.32,
  ease: [0.16, 1, 0.3, 1],
};

/**
 * {@link micro}'s length in MILLISECONDS.
 *
 * ★ EXPORTED SO A CALLER THAT MUST SEQUENCE AGAINST THE MOVEMENT READS THE SAME
 * NUMBER THE MOVEMENT DOES. ★ Something that has to happen AFTER a micro
 * transition — a mode that may not flip until the control leaving it has gone —
 * needs the duration as a number, and a second literal at that call site is a
 * drift that shows up as a control cut off mid-exit rather than as a failure.
 */
export const MICRO_MS = 150;

/** Micro-interactions: colour, border, background. 0.15s, no exceptions. */
export const micro: Transition = { duration: MICRO_MS / 1000, ease: "easeOut" };

/**
 * Fade-rise entrance. Lists and sections stagger their children by 40ms —
 * content never pops in flat.
 */
export const fadeRise: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

/**
 * {@link fadeRise} with the entrance collapsed — its reduced-motion counterpart.
 *
 * ★ IT EXISTS BECAUSE A `transition` PROP CANNOT REACH THIS ONE. ★ `fadeRise`
 * declares its transition INSIDE `visible`, and Motion resolves a labelled
 * variant's own transition ahead of the element's `transition` prop — the prop
 * is only the default. So the usual reduced-motion shape,
 * `transition={reduce ? { duration: 0 } : …}`, is silently ignored here, and a
 * caller that also stops branching `initial` (which it must, because branching
 * `initial` on a client-only preference is a hydration mismatch: the server has
 * no `matchMedia`) would hand a reduced-motion reader the full 0.35s, 8px
 * entrance. That trades one design-lock violation for another. Swapping the
 * whole variants object is the only form that reaches the transition.
 *
 * ★ ITS `hidden` IS BYTE-FOR-BYTE `fadeRise`'s, WHICH IS THE HALF THAT MATTERS
 * AT SSR. ★ Both inline the same initial markup, so choosing between them on a
 * preference the server cannot read is not itself a mismatch — only the
 * duration differs, and a duration is not a style the server rendered.
 *
 * `visible` names EVERY key `hidden` does. A collapsed variant that dropped `y`
 * would leave the 8px offset on screen permanently while every mechanism-level
 * check still passed, which is the failure mode this whole class is about.
 */
export const stillFadeRise: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0 } },
};

export const staggerParent: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.04 } },
};

/**
 * {@link staggerParent} with the cascade collapsed — the reduced-motion parent.
 *
 * ★ IT EXISTS BECAUSE THE CHILDREN STILL PLAY, AND A CASCADE OF INSTANT
 * ARRIVALS IS STILL MOTION. ★ Under the preference each child crosses its
 * entrance in zero seconds, but a `staggerParent` still hands out the 40ms
 * offsets, so a six-row list pops its rows in over a quarter of a second —
 * nothing moving, everything arriving. A variant-level `transition` is what
 * Motion resolves for a labelled variant, so a `transition` PROP on the parent
 * cannot reach it; the whole variants object is swapped instead.
 *
 * ★ ITS `hidden` IS `{}`, THE SAME AS {@link staggerParent}'s, AND THAT IS THE
 * HALF THAT MATTERS AT SSR. ★ The two inline identical markup for the container
 * itself, so choosing between them on a client-only preference cannot be a
 * hydration mismatch — only the orchestration differs, and orchestration is not
 * a style. That is the whole reason this is a second variants object rather
 * than an `initial={reduce ? false : "hidden"}`, which IS a mismatch: the
 * server has no `matchMedia`, so it always renders the `"hidden"` branch while
 * a reduced-motion client's first render takes the other one.
 */
export const stillParent: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0, delayChildren: 0 } },
};

/**
 * THE BOARD RECIPE — one row arriving on a list, or one panel replacing the
 * panel that was there. Rises 6px and sharpens out of a 3px blur; `leave` is a
 * fixed sideways nudge, so a row that is deleted reads as LEAVING rather than
 * as falling out of the stack the rows below it are closing.
 *
 * It is a named recipe because it was hand-rolled three times before it was one
 * — the roster's Invited rows, the roster's departure panel and the entry
 * surface's tab panel — with the same numbers and three separate chances to
 * drift. Reach for {@link fadeRise} for a whole section entering a page; reach
 * for this when a thing comes and goes inside one.
 *
 * ★ IT CARRIES THREE STATES, NOT TWO, AND THAT IS WHY IT IS NOT `fadeRise`.
 * A list under `AnimatePresence` needs an exit target, and a row's exit is not
 * its entrance played backwards. The label is `leave` rather than `exit` so it
 * never reads as Motion's own reserved `exit` PROP, which is what selects it:
 * `exit="leave"`.
 *
 * Reduced motion is the caller's to collapse — `initial={reduce ? false :
 * "hidden"}` with `transition={{ duration: 0 }}` — because Motion animates in
 * JS and never sees the global rule in `globals.css`. Pass the WHOLE `visible`
 * target either way: a partial one leaves the initial styles on screen forever.
 */
export const riseIn: Variants = {
  hidden: { opacity: 0, y: 6, filter: "blur(3px)" },
  visible: { opacity: 1, y: 0, filter: "blur(0px)" },
  leave: { opacity: 0, x: 12, filter: "blur(3px)" },
};

/**
 * A WHOLE REGION REPLACING THE REGION THAT WAS THERE — the recipe for an
 * `AnimatePresence mode="wait"` whose two arms are entire screens rather than
 * rows in a list.
 *
 * ★ IT IS {@link fadeRise} WITH THE DEPARTURE THAT RECIPE CANNOT EXPRESS. ★
 * `fadeRise` is already the house entrance for a whole section arriving on a
 * page, and its numbers are taken verbatim here; what it does not carry is a
 * third state, so a section under a presence is CUT on the way out rather than
 * played. That is the whole of the gap this fills, and the entrance is
 * deliberately identical so a region that arrives on a fresh page and a region
 * that arrives in an exchange read as the same movement.
 *
 * ★ AND IT IS NOT {@link riseIn}, FOR TWO REASONS. ★ That recipe's `leave`
 * nudges 12px sideways, which is right for a row DELETED from a list — the point
 * being that it left, rather than fell out of a stack closing over it — and
 * wrong for an exchange, where a fixed drift claims a direction that has nothing
 * to do with what was pressed. `ui/tabs.tsx` re-spells the same three variants
 * to make exactly that change, and `docs/04-frontend.md` states the rule:
 * nothing in a panel exchange moves sideways. The second reason is the BLUR. 3px
 * reads as defocus on a row and as a GPU bill on a region holding full-bleed
 * model renders, so a region leaves on a straight fade and nothing else.
 *
 * ★ WHAT IT DOES AND DOES NOT ASSUME ABOUT THE ARM INSIDE IT. ★ The 8px rise is
 * written for a region that arrives as ONE slab — a board, an editor, a reader
 * — which is the case with no layer of its own to fight. An arm that staggers
 * its own children (a `CoverGrid`, a `TabPanelStack`) rises twice, once as the
 * container and once per cell, and reads as a deeper entrance rather than as two
 * movements: same direction, same distance, same curve. It is recorded because
 * it is the thing a reader would otherwise have to rediscover — `ui/tabs.tsx`
 * keeps the two layers apart precisely because there a 200ms slab FADE carries
 * cards that are springing, and the two do fight.
 *
 * ★ THE EXIT TAKES THE POINTER OUT WITH IT. ★ `mode="wait"` keeps the outgoing
 * arm MOUNTED for the length of its departure — that is what it is for — so the
 * screen the founder has just left stays a hit target, holding the closures of a
 * render that has already been superseded. `ui/swap.tsx` records the same trap
 * on the same mechanism: `pointerEvents` is not animatable, so Motion writes it
 * on the first frame of the exit, which is exactly when it has to land. It is
 * named on all three states rather than on `leave` alone, because an interrupted
 * exit that re-enters would otherwise keep what the departure wrote and leave a
 * screen that is visible and permanently inert.
 */
export const regionIn: Variants = {
  hidden: { opacity: 0, y: 8, pointerEvents: "auto" },
  visible: {
    opacity: 1,
    y: 0,
    pointerEvents: "auto",
    transition: { duration: 0.35, ease: "easeOut" },
  },
  leave: { opacity: 0, y: 0, pointerEvents: "none", transition: micro },
};

/**
 * {@link regionIn} with both movements collapsed — its reduced-motion counterpart.
 *
 * The argument {@link stillFadeRise} makes, applied to a recipe with three
 * states rather than two: every transition here lives INSIDE a labelled variant,
 * and Motion resolves a labelled variant's own transition ahead of the element's
 * `transition` prop — so the usual `transition={reduce ? …}` is silently ignored
 * and swapping the whole variants object is the only form that reaches it.
 *
 * `hidden` is byte-for-byte {@link regionIn}'s, which is the half that matters at
 * SSR: both inline the same initial markup, so choosing between them on a
 * preference the server cannot read is not itself a mismatch — only the
 * durations differ, and a duration is not a style the server rendered.
 *
 * Every state names every key the others do. A `visible` that dropped `y` would
 * park the 8px offset on screen forever while every mechanism check still
 * passed, and a `leave` that dropped `pointerEvents` would hand a reader who
 * asked for less motion the live outgoing screen this recipe exists to retire.
 */
export const stillRegionIn: Variants = {
  hidden: { opacity: 0, y: 8, pointerEvents: "auto" },
  visible: {
    opacity: 1,
    y: 0,
    pointerEvents: "auto",
    transition: { duration: 0 },
  },
  leave: {
    opacity: 0,
    y: 0,
    pointerEvents: "none",
    transition: { duration: 0 },
  },
};

/** Overlay + box pair for modal-language surfaces. */
export const overlayVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
};

export const boxVariants: Variants = {
  hidden: { opacity: 0, y: 8, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1, transition: rise },
};

/**
 * THE GET-IN STEP CHOREOGRAPHY, ported verbatim from
 * `../screenspace-ai-legacy/apps/main/lib/motion.ts`.
 *
 * These four are the one place in this file that reaches for a duration on
 * something that moves, against the rule stated at the top. That is not drift:
 * the sign-in and onboarding hand-off is the movement the founder asked to
 * reproduce exactly, and a spring re-times it into a different feel. Retuning
 * these to `spring` is a design change, not a cleanup — so it takes a decision,
 * not a refactor.
 *
 * They use `initial` / `animate` / `exit` rather than this file's `hidden` /
 * `visible`, because the step containers drive `AnimatePresence` and need the
 * third state. Do not rename them into the pair above; a container and its
 * items must agree on variant names, and these travel as a set.
 *
 * ─── ★ THE OTHER CARVE-OUT, RECORDED HERE BECAUSE THIS IS THE REGISTER ★ ───
 *
 * `world-studio/_components/labels/transformation-labels.tsx` runs its
 * transformation-label BOUNCE — the 300 ms scale pulse a label fires when it
 * crosses the compare divider and flips to the other side's word — on
 * `{ duration: 0.3 }`. It lives in that file because it is that surface's
 * number, and it is named here because a duration on something that moves has
 * to be findable from the rule it departs from; a carve-out nobody can
 * enumerate is indistinguishable from drift.
 *
 * It is admitted on a different ground from the four above, and the ground is
 * stronger. Those are a ported feel. The bounce is three keyframes returning to
 * where they started, which a spring cannot express at all: a spring has ONE
 * target and models the settle toward it, so "go to 1.09 and come back" would
 * have to be split into two springs whose timing is then invented rather than
 * ported. Retuning it is a design decision about the compare feedback a
 * hard-edged wipe has no crossfade to give — not a cleanup.
 */

/** One element rising into place. Items are direct children of a container. */
export const revealItem: Variants = {
  initial: { opacity: 0, y: -10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

/**
 * Stagger-only container for a nested group — the login method buttons, say —
 * that reveals its own children while leaving the page-level fade and scale to
 * an ancestor step container. No `exit`, deliberately.
 */
export const revealGroup: Variants = {
  initial: {},
  animate: { transition: { staggerChildren: 0.1 } },
};

/**
 * A form that reveals field by field rather than arriving as one slab, picking
 * up where the heading above it left off.
 *
 * ★ IT IS DRIVEN EXPLICITLY, NOT INHERITED, and that is the whole reason it is
 * a separate recipe. A form using {@link revealGroup} would rely on the step
 * container's variant label reaching it — and that chain BREAKS the moment
 * anything between them sets its own object `animate`, which
 * `JoinOrCreateCard`'s keyed tab-panel enter does. Inheriting there would leave
 * every field parked at `initial`: opacity 0, invisible, on a path only a
 * caller holding an invitation ever sees. So the form sets
 * `initial="initial" animate="animate"` itself and cannot be starved.
 *
 * The cost of self-driving is that it starts when it mounts rather than when
 * its turn comes, so `delayChildren` buys back the beat the container's own
 * stagger would have given it and the cascade still reads as one run.
 */
export const revealFormGroup: Variants = {
  initial: {},
  animate: { transition: { delayChildren: 0.1, staggerChildren: 0.08 } },
};

/**
 * A step container: staggers its items in, and on advance under
 * `mode="wait"` fades out and shrinks before the next step mounts, so the two
 * are never on screen together. `exitScale` sets how far it shrinks.
 */
function stepContainer(exitScale: number): Variants {
  return {
    initial: {},
    animate: { transition: { staggerChildren: 0.1 } },
    exit: {
      opacity: 0,
      scale: exitScale,
      transition: { duration: 0.2, ease: "easeOut" },
    },
  };
}

/**
 * {@link stepContainer} with both orchestrations collapsed.
 *
 * The same argument {@link stillFadeRise} makes, for the same reason: the
 * stagger and the exit both live in variant-level transitions, so a
 * `transition` prop cannot reach either. `initial` is `{}` in both, so the two
 * inline identical SSR markup and the swap cannot be a hydration mismatch.
 *
 * The exit keeps its `opacity` and `scale` KEYS at `duration: 0` rather than
 * dropping them — under `mode="wait"` the next step does not mount until this
 * one's exit resolves, and a variant with no target for a key it is animating
 * from is how a hand-off stops resolving at all.
 */
function stillStepContainer(exitScale: number): Variants {
  return {
    initial: {},
    animate: { transition: { staggerChildren: 0 } },
    exit: {
      opacity: 0,
      scale: exitScale,
      transition: { duration: 0 },
    },
  };
}

/** Onboarding step hand-off — shrinks to 0.95 on exit. */
export const onboardingStepContainer = stepContainer(0.95);

/** Auth (sign-in / sign-up) step hand-off — shrinks to 0.9 on exit. */
export const authStepContainer = stepContainer(0.9);

/**
 * {@link authStepContainer}, collapsed.
 *
 * There is deliberately no onboarding counterpart. Its flow
 * (`(entry)/onboarding/_components/onboarding-flow.tsx`) never calls
 * `useReducedMotion` at all — it writes `initial` unbranched and leans on
 * `MotionConfig reducedMotion="user"` — so it carries no hydration mismatch and
 * needs nothing from here. `reducedMotion="user"` does not reach a
 * variant-level stagger or exit, which is a motion-lock question on that
 * surface and not this milestone's to answer; an unused export asserting
 * otherwise would be the wrong kind of answer to leave lying around.
 */
export const stillAuthStepContainer = stillStepContainer(0.9);
