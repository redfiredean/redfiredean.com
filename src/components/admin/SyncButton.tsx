"use client";

import { AnimatePresence, motion } from "motion/react";
import { useActionState } from "react";
import { syncNow } from "@/app/admin/actions";
import { spring } from "@/lib/motion";
import { RefreshIcon } from "../icons";
import { SITE } from "@/lib/sites";

export function SyncButton() {
  const [state, action, pending] = useActionState(syncNow, null);
  return (
    <form action={action} className="rf-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
      <div className="flex-1">
        <p className="text-fg text-[15px] font-semibold">Check for new stuff</p>
        <p className="text-fg-muted mt-0.5 text-[13px] leading-relaxed">
          {SITE.githubUser ? "Looks at your GitHub and YouTube right now." : "Looks at your YouTube channel and playlists right now."} It also happens on its own.
        </p>
        <AnimatePresence mode="wait">
          {state && (
            <motion.p
              key={state.message ?? state.error}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={spring}
              className={`mt-2 text-[13px] font-semibold ${state.error ? "text-danger" : "text-success"}`}
            >
              {state.error ?? state.message}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <button type="submit" className="rf-btn rf-btn-secondary" disabled={pending}>
        <RefreshIcon className={pending ? "animate-spin" : ""} />
        {pending ? "Checking…" : "Check now"}
      </button>
    </form>
  );
}
