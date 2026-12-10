"use client";

/* eslint-disable @next/next/no-img-element */
import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/app/admin/actions";
import { PLATFORMS } from "@/lib/site";
import { ImageIcon, StarIcon, TrashIcon } from "../icons";

export function Label({ children, help }: { children: ReactNode; help?: string }) {
  return (
    <span className="mb-2 block">
      <span className="block text-[0.95rem] font-semibold">{children}</span>
      {help && <span className="mt-0.5 block text-sm text-text-muted">{help}</span>}
    </span>
  );
}

export function SaveButton({ children = "Save" }: { children?: ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary min-h-13 w-full px-8 text-lg sm:w-auto" disabled={pending}>
      {pending ? "Saving…" : children}
    </button>
  );
}

/** A form wired to a server action, with a sticky save bar and a "Saved!" flash. */
export function ActionForm({
  action,
  children,
  submitLabel,
  extra,
}: {
  action: (s: FormState, fd: FormData) => Promise<FormState>;
  children: ReactNode;
  submitLabel?: string;
  extra?: ReactNode;
}) {
  const [state, formAction] = useActionState(
    async (prev: (FormState & { at?: number }) | null, fd: FormData) => {
      const r = await action(prev, fd);
      return r ? { ...r, at: Date.now() } : r;
    },
    null,
  );
  const [dismissed, setDismissed] = useState<number | undefined>();
  useEffect(() => {
    if (!state?.ok) return;
    const t = setTimeout(() => setDismissed(state.at), 2500);
    return () => clearTimeout(t);
  }, [state]);
  const flash = state && state.at !== dismissed ? state : null;

  return (
    <form action={formAction} className="space-y-7">
      {children}
      <div className="sticky bottom-0 -mx-5 flex flex-col-reverse gap-3 border-t-[0.5px] border-edge bg-bg-deep/90 px-5 pt-4 backdrop-blur-xl safe-bottom sm:mx-0 sm:flex-row sm:items-center sm:rounded-card sm:border-[0.5px] sm:px-4 sm:pb-4">
        <SaveButton>{submitLabel}</SaveButton>
        {extra}
        {flash && (
          <p
            role="status"
            className={`text-center font-semibold sm:text-left ${flash.error ? "text-danger" : "text-success"}`}
          >
            {flash.error ?? flash.message}
          </p>
        )}
      </div>
    </form>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input type="text" autoComplete="off" {...props} className="field" />;
}

export function TextArea({ rows = 5, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={rows} {...props} className="field" />;
}

export function Toggle({ name, defaultChecked, label }: { name: string; defaultChecked: boolean; label: string }) {
  const [on, setOn] = useState(defaultChecked);
  return (
    <label className="card flex min-h-16 cursor-pointer items-center justify-between gap-4 px-4">
      <span className="font-semibold">{label}</span>
      <span className="flex items-center gap-3">
        <span className={`text-sm font-semibold ${on ? "text-success" : "text-text-muted"}`}>
          {on ? "Showing on site" : "Hidden"}
        </span>
        <input
          type="checkbox"
          name={name}
          checked={on}
          onChange={(e) => setOn(e.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className={`relative h-8 w-14 rounded-full transition ${on ? "bg-[image:var(--grad-brand)]" : "bg-surface-3"}`}
        >
          <span
            className={`absolute top-1 size-6 rounded-full bg-white shadow transition-all ${on ? "left-7" : "left-1"}`}
          />
        </span>
      </span>
    </label>
  );
}

export function PlatformPicker({
  name,
  defaultValue,
  multiple,
}: {
  name: string;
  defaultValue: string[];
  multiple: boolean;
}) {
  const [picked, setPicked] = useState<string[]>(defaultValue);
  const [custom, setCustom] = useState("");
  const options = [...new Set([...PLATFORMS, ...picked])];

  function toggle(p: string) {
    setPicked((cur) =>
      multiple ? (cur.includes(p) ? cur.filter((x) => x !== p) : [...cur, p]) : cur.includes(p) ? [] : [p],
    );
  }

  function addCustom() {
    const v = custom.trim();
    if (!v) return;
    setPicked((cur) => (multiple ? [...new Set([...cur, v])] : [v]));
    setCustom("");
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {options.map((p) => {
          const on = picked.includes(p);
          return (
            <button
              key={p}
              type="button"
              onClick={() => toggle(p)}
              aria-pressed={on}
              className={`min-h-11 rounded-full border-[0.5px] px-4 text-[0.95rem] font-semibold transition ${
                on
                  ? "border-transparent bg-[image:var(--grad-brand)] text-white"
                  : "border-edge-strong bg-surface text-text-dim"
              }`}
            >
              {p}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex gap-2">
        <input
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCustom();
            }
          }}
          placeholder="Something else?"
          className="field max-w-60"
        />
        <button type="button" onClick={addCustom} className="btn btn-secondary">
          Add
        </button>
      </div>
      {picked.map((p) => (
        <input key={p} type="hidden" name={name} value={p} />
      ))}
    </div>
  );
}

export function StarPicker({ name, defaultValue }: { name: string; defaultValue: number }) {
  const [value, setValue] = useState(defaultValue);
  // Tap a star for a whole score. Tap the same star again to take off half.
  function tap(n: number) {
    setValue((v) => (v === n ? n - 0.5 : n));
  }
  return (
    <div>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => tap(n)}
            aria-label={`${n} stars`}
            className="relative grid size-14 place-items-center transition active:scale-90"
          >
            <StarIcon size={44} filled={false} className="absolute text-text-faint" />
            {value >= n - 0.5 && (
              <span
                className="absolute inset-0 grid place-items-center overflow-hidden"
                style={{ clipPath: value >= n ? undefined : "inset(0 50% 0 0)" }}
              >
                <StarIcon size={44} className="text-star" />
              </span>
            )}
          </button>
        ))}
        <span className="font-display ml-3 text-2xl font-extrabold">{value}</span>
      </div>
      <p className="mt-1 text-sm text-text-muted">Tap the same star twice for a half star.</p>
      <input type="hidden" name={name} value={value} />
    </div>
  );
}

/** Shrinks a photo in the browser so iPad pictures upload fast. */
async function shrink(file: File, maxSide = 1600): Promise<Blob> {
  if (file.type === "image/gif") return file;
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b ?? file), "image/jpeg", 0.86));
}

export function ImageField({
  name,
  defaultValue,
  aspect = "aspect-[16/10]",
}: {
  name: string;
  defaultValue: string | null;
  aspect?: string;
}) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const blob = await shrink(file);
      const fd = new FormData();
      fd.append("file", blob, "upload.jpg");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !json.url) throw new Error(json.error ?? "Upload failed");
      setUrl(json.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <input type="hidden" name={name} value={url} />
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={onPick} />
      <div className={`card relative w-full max-w-md overflow-hidden ${aspect}`}>
        {url ? (
          <img src={url} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-text-muted"
          >
            <ImageIcon size={36} />
            <span className="font-semibold">Add a picture</span>
          </button>
        )}
        {busy && (
          <div className="absolute inset-0 grid place-items-center bg-black/60 font-semibold">Uploading…</div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => input.current?.click()} className="btn btn-secondary" disabled={busy}>
          <ImageIcon size={18} /> {url ? "Change picture" : "Choose picture"}
        </button>
        {url && (
          <button type="button" onClick={() => setUrl("")} className="btn btn-ghost">
            <TrashIcon size={18} /> Remove
          </button>
        )}
      </div>
      {error && <p className="mt-2 text-sm font-semibold text-danger">{error}</p>}
    </div>
  );
}
