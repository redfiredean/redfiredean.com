"use client";

import { useActionState, useRef, useEffect } from "react";
import { addVideo } from "../actions";
import { PlusIcon } from "@/components/icons";

export function AddVideo() {
  const [state, action, pending] = useActionState(addVideo, null);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) form.current?.reset();
  }, [state]);
  return (
    <form ref={form} action={action} className="rf-card p-4">
      <label className="block">
        <span className="rf-label">Add an older video by its link</span>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            name="url"
            type="url"
            inputMode="url"
            placeholder="Paste a YouTube link"
            required
            className="rf-field"
          />
          <button type="submit" className="rf-btn rf-btn-secondary" disabled={pending}>
            <PlusIcon /> {pending ? "Adding…" : "Add"}
          </button>
        </div>
      </label>
      {state && (
        <p className={`mt-2 text-[13px] font-semibold ${state.error ? "text-danger" : "text-success"}`}>
          {state.error ?? state.message}
        </p>
      )}
    </form>
  );
}
