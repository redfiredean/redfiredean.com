"use client";

import { MotionConfig, motion, useReducedMotion, type Variants } from "motion/react";
import { useActionState } from "react";
import { FlameMark } from "@/components/icons";
import { authStepContainer, spring, stillAuthStepContainer } from "@/lib/motion";
import { login } from "../actions";
import { SITE } from "@/lib/sites";

/* screenspace-admin's AuthShell: no panel, straight on the ground; the brand
   tile, the heading, then the form, each springing in on the step stagger. */
const item: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: spring },
};

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  const reduce = useReducedMotion();
  return (
    <MotionConfig reducedMotion="user">
      <main className="flex min-h-dvh flex-col items-center justify-center px-6 py-12">
        <motion.div
          className="w-full max-w-sm"
          variants={reduce ? stillAuthStepContainer : authStepContainer}
          initial="initial"
          animate="animate"
        >
          <motion.div variants={item} className="mb-7 flex w-full flex-col items-center gap-4 text-center">
            <span className="inline-flex size-16 items-center justify-center rounded-[9px] bg-[image:var(--grad-brand)] shadow-glow">
              <FlameMark size={40} mono />
            </span>
            <div className="flex w-full flex-col gap-1.5">
              <h1 className="text-fg text-xl font-bold tracking-[-0.01em] text-balance">{SITE.first} Admin</h1>
              <p className="text-fg-dim w-full text-[13px] leading-relaxed">Type your password to edit your site.</p>
            </div>
          </motion.div>
          <motion.form variants={item} action={action} className="flex flex-col gap-4">
            <label className="block">
              <span className="rf-label">Password</span>
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                autoFocus
                required
                className="rf-field"
              />
            </label>
            {state?.error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-danger text-[13px] font-semibold"
                role="alert"
              >
                {state.error}
              </motion.p>
            )}
            <button type="submit" className="rf-btn rf-btn-primary w-full" disabled={pending}>
              {pending ? "Checking…" : "Let me in"}
            </button>
          </motion.form>
        </motion.div>
      </main>
    </MotionConfig>
  );
}
