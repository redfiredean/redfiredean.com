"use client";

import { useActionState } from "react";
import { syncNow } from "@/app/admin/actions";
import { RefreshIcon } from "../icons";

export function SyncButton() {
  const [state, action, pending] = useActionState(syncNow, null);
  return (
    <form action={action} className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
      <div className="flex-1">
        <p className="font-display text-lg font-bold">Check for new stuff</p>
        <p className="text-sm text-text-muted">
          Looks at your GitHub and YouTube right now. It also happens on its own every so often.
        </p>
        {state && (
          <p className={`mt-2 font-semibold ${state.error ? "text-danger" : "text-success"}`}>
            {state.error ?? state.message}
          </p>
        )}
      </div>
      <button type="submit" className="btn btn-secondary min-h-12" disabled={pending}>
        <RefreshIcon size={18} className={pending ? "animate-spin" : ""} />
        {pending ? "Checking…" : "Check now"}
      </button>
    </form>
  );
}
