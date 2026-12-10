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
    <form ref={form} action={action} className="card p-4">
      <label className="block">
        <span className="mb-2 block font-semibold">Add an older video by its link</span>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            name="url"
            type="url"
            inputMode="url"
            placeholder="Paste a YouTube link"
            required
            className="field"
          />
          <button type="submit" className="btn btn-secondary min-h-12" disabled={pending}>
            <PlusIcon size={18} /> {pending ? "Adding…" : "Add"}
          </button>
        </div>
      </label>
      {state && (
        <p className={`mt-2 font-semibold ${state.error ? "text-danger" : "text-success"}`}>
          {state.error ?? state.message}
        </p>
      )}
    </form>
  );
}
