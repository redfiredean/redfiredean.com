"use client";

import { useActionState } from "react";
import { FlameMark } from "@/components/icons";
import { login } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <main className="grid min-h-dvh place-items-center px-5">
      <div className="atmos" aria-hidden />
      <form action={action} className="card relative z-10 w-full max-w-sm p-7 shadow-[var(--shadow-card)]">
        <FlameMark size={48} />
        <p className="eyebrow mt-5">Red Fire</p>
        <h1 className="font-display mt-1 text-3xl font-extrabold">Admin</h1>
        <label className="mt-7 block">
          <span className="mb-2 block font-semibold">Password</span>
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            autoFocus
            required
            className="field"
          />
        </label>
        {state?.error && <p className="mt-3 font-semibold text-danger">{state.error}</p>}
        <button type="submit" className="btn btn-primary mt-6 min-h-13 w-full text-lg" disabled={pending}>
          {pending ? "Checking…" : "Let me in"}
        </button>
      </form>
    </main>
  );
}
