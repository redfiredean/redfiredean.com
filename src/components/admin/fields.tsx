"use client";

/* eslint-disable @next/next/no-img-element */
import { motion } from "motion/react";
import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/app/admin/actions";
import { spring } from "@/lib/motion";
import { parseYouTubeId, youtubeThumb } from "@/lib/format";
import { PLATFORMS } from "@/lib/site";
import { SITE } from "@/lib/sites";
import { ImageIcon, PlusIcon, StarIcon, TrashIcon, YouTubeIcon } from "../icons";
import { SortableList } from "./SortableList";

export function Label({ children, help }: { children: ReactNode; help?: string }) {
  return (
    <span className="mb-2 block">
      <span className="rf-label mb-0">{children}</span>
      {help && <span className="text-fg-faint mt-1 block text-[12.5px] leading-snug normal-case">{help}</span>}
    </span>
  );
}

export function SaveButton({ children = "Save" }: { children?: ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="rf-btn rf-btn-primary w-full sm:w-auto" disabled={pending}>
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
      <div className="border-sep sticky bottom-0 z-10 -mx-4 flex flex-col-reverse gap-3 border-t bg-[var(--glass-bar)] px-4 pt-4 safe-bottom sm:mx-0 sm:flex-row sm:items-center sm:rounded-panel sm:border sm:border-edge sm:p-3">
        <SaveButton>{submitLabel}</SaveButton>
        {extra}
        {flash && (
          <motion.p
            key={flash.at}
            role="status"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={spring}
            className={`text-center text-[13px] font-semibold sm:text-left ${flash.error ? "text-danger" : "text-success"}`}
          >
            {flash.error ?? flash.message}
          </motion.p>
        )}
      </div>
    </form>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input type="text" autoComplete="off" {...props} className="rf-field" />;
}

export function TextArea({ rows = 5, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={rows} {...props} className="rf-field" />;
}

/* `ui/switch.tsx`: the track on --track, checked fills a 38% brand wash on
   the accent line and the thumb steps up to full fg. Sized up for a finger. */
export function Toggle({ name, defaultChecked, label }: { name: string; defaultChecked: boolean; label: string }) {
  const [on, setOn] = useState(defaultChecked);
  return (
    <label className="rf-card flex min-h-16 cursor-pointer items-center justify-between gap-4 px-4">
      <span className="text-fg text-[15px] font-semibold">{label}</span>
      <span className="flex items-center gap-3">
        <span className={`text-[12.5px] font-semibold transition-colors ${on ? "text-success" : "text-fg-muted"}`}>
          {on ? "Showing on site" : "Hidden"}
        </span>
        <input type="checkbox" name={name} checked={on} onChange={(e) => setOn(e.target.checked)} className="peer sr-only" />
        <span
          aria-hidden
          className={`relative h-8 w-[52px] shrink-0 rounded-full border transition-[background,border-color] duration-150 ease-out peer-focus-visible:outline-2 peer-focus-visible:outline-accent ${
            on ? "border-accent-line bg-[color-mix(in_srgb,var(--brand-from)_38%,transparent)]" : "border-edge bg-track"
          }`}
        >
          <span
            className={`absolute top-[3px] size-6 rounded-full transition-[left,background] duration-300 ease-spring ${
              on ? "bg-fg left-[23px]" : "bg-fg-muted left-[3px]"
            }`}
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
              className={`rf-btn h-11 px-4 text-[13px] ${
                on
                  ? "border-accent-line bg-accent-wash text-accent"
                  : "rf-btn-secondary text-fg-dim"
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
          className="rf-field max-w-60"
        />
        <button type="button" onClick={addCustom} className="rf-btn rf-btn-secondary h-[46px] px-5">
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
            className="relative grid size-14 place-items-center transition-[scale] duration-300 ease-spring active:scale-90"
          >
            <StarIcon size={44} filled={false} className="text-fg-faint absolute" />
            {value >= n - 0.5 && (
              <span
                className="absolute inset-0 grid place-items-center overflow-hidden"
                style={{ clipPath: value >= n ? undefined : "inset(0 50% 0 0)" }}
              >
                <StarIcon size={44} className="text-amber" />
              </span>
            )}
          </button>
        ))}
        <span className="text-fg ml-3 text-2xl font-extrabold tabular-nums">{value}</span>
      </div>
      <p className="text-fg-faint mt-1 text-[12.5px]">Tap the same star twice for a half star.</p>
      <input type="hidden" name={name} value={value} />
    </div>
  );
}

/**
 * Gets every picture ready for the web before it uploads: no wider or taller
 * than 2000px (sharp on a big retina screen), saved as WebP at a quality you
 * can't tell from the original. Browsers that can't write WebP (older Safari)
 * fall back to JPEG, or PNG when the picture has see-through parts. GIFs pass
 * through untouched so animations keep moving, and if the result would be
 * bigger than what Dean picked, the original goes up instead.
 */
const MAX_SIDE = 2000;

function toBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}

function hasTransparency(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const data = ctx.getImageData(0, 0, w, h).data;
  for (let i = 3; i < data.length; i += 4) if (data[i] < 255) return true;
  return false;
}

async function optimise(file: File): Promise<Blob> {
  if (file.type === "image/gif") return file;
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  let out = await toBlob(canvas, "image/webp", 0.85);
  if (out?.type !== "image/webp") {
    const alpha = file.type !== "image/jpeg" && hasTransparency(ctx, canvas.width, canvas.height);
    out = alpha ? await toBlob(canvas, "image/png") : await toBlob(canvas, "image/jpeg", 0.88);
  }
  if (!out) return file;
  const allowed = ["image/jpeg", "image/png", "image/webp"].includes(file.type);
  return allowed && scale === 1 && file.size <= out.size ? file : out;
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
      const blob = await optimise(file);
      const fd = new FormData();
      fd.append("file", blob, `upload.${blob.type.split("/")[1] ?? "jpg"}`);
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
      <div className={`rf-card relative w-full max-w-md overflow-hidden ${url ? "" : "border-dashed border-edge-strong"} ${aspect}`}>
        {url ? (
          <img src={url} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="text-fg-muted hover:text-fg absolute inset-0 flex flex-col items-center justify-center gap-2 transition-colors"
          >
            <span className="grid size-14 place-items-center rounded-full bg-[image:var(--grad-brand)] text-white shadow-glow"><ImageIcon size={26} /></span>
            <span className="text-fg text-[15px] font-semibold">Add a picture</span>
            <span className="text-fg-faint text-[12.5px]">From your photos or screenshots</span>
          </button>
        )}
        {busy && (
          <div className="text-fg absolute inset-0 grid place-items-center bg-[var(--scrim)] text-[13px] font-semibold">Uploading…</div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => input.current?.click()} className="rf-btn rf-btn-secondary rf-btn-md h-11" disabled={busy}>
          <ImageIcon size={18} /> {url ? "Change picture" : "Choose picture"}
        </button>
        {url && (
          <button type="button" onClick={() => setUrl("")} className="rf-btn rf-btn-ghost rf-btn-md h-11">
            <TrashIcon size={18} /> Remove
          </button>
        )}
      </div>
      {error && <p className="text-danger mt-2 text-[13px] font-semibold">{error}</p>}
    </div>
  );
}

const PILL_ON = "border-accent-line bg-accent-wash text-accent";

/** One choice from a row of buttons (a video's shelf, say). */
export function ChoicePicker({
  name,
  defaultValue,
  options,
}: {
  name: string;
  defaultValue: string;
  options: { value: string; label: string }[];
}) {
  const [value, setValue] = useState(defaultValue);
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value || "none"}
          type="button"
          onClick={() => setValue(o.value)}
          aria-pressed={value === o.value}
          className={`rf-btn h-11 px-4 text-[13px] ${value === o.value ? PILL_ON : "rf-btn-secondary text-fg-dim"}`}
        >
          {o.label}
        </button>
      ))}
      <input type="hidden" name={name} value={value} />
    </div>
  );
}

type ListItem = { key: string; text: string };

/* Keys for list rows: only ever unique, never meaningful. */
let nextListKey = 0;

/**
 * An ordered list of short texts (a trick shot's steps or rules): type in
 * each box, "Add" puts a new one at the bottom, the bin takes one out, and
 * the grip drags one to a new spot. Each box posts as `name`, in order.
 */
export function ListEditor({
  name,
  defaultValue,
  addLabel,
  placeholder,
  numbered = false,
}: {
  name: string;
  defaultValue: string[];
  addLabel: string;
  placeholder?: string;
  numbered?: boolean;
}) {
  const make = (text: string): ListItem => ({ key: `${name}-${nextListKey++}`, text });
  const [items, setItems] = useState<ListItem[]>(() => defaultValue.map(make));
  const [focusKey, setFocusKey] = useState<string | null>(null);

  const update = (key: string, text: string) => setItems((cur) => cur.map((it) => (it.key === key ? { ...it, text } : it)));
  const remove = (key: string) => setItems((cur) => cur.filter((it) => it.key !== key));
  function add() {
    const item = make("");
    setItems((cur) => [...cur, item]);
    setFocusKey(item.key);
  }

  return (
    <div>
      {items.length > 0 && (
        <SortableList
          items={items}
          getKey={(it) => it.key}
          getLabel={(it) => it.text || "this one"}
          label={`${addLabel}, in order`}
          onMove={async (keys) => {
            setItems((cur) => {
              const byKey = new Map(cur.map((it) => [it.key, it]));
              return keys.map((k) => byKey.get(k)).filter((it): it is ListItem => !!it);
            });
            return true;
          }}
          renderItem={(it, handle) => (
            <div className="rf-card flex items-start gap-2 p-2">
              {handle}
              {numbered && (
                <span className="shadow-glow mt-2 grid size-7 shrink-0 place-items-center rounded-full bg-[image:var(--grad-brand)] text-[13px] font-extrabold text-white tabular-nums">
                  {items.findIndex((x) => x.key === it.key) + 1}
                </span>
              )}
              <textarea
                name={name}
                rows={2}
                value={it.text}
                placeholder={placeholder}
                autoFocus={it.key === focusKey}
                onChange={(e) => update(it.key, e.target.value)}
                className="rf-field min-h-11 flex-1 resize-y [field-sizing:content]"
              />
              <button
                type="button"
                onClick={() => remove(it.key)}
                aria-label="Take this one out"
                className="rf-btn rf-btn-ghost size-11 shrink-0 px-0"
              >
                <TrashIcon size={18} />
              </button>
            </div>
          )}
        />
      )}
      <button type="button" onClick={add} className={`rf-btn rf-btn-secondary rf-btn-md h-11 ${items.length ? "mt-3" : ""}`}>
        <PlusIcon size={18} /> {addLabel}
      </button>
    </div>
  );
}

export type PickableVideo = { youtubeId: string; title: string; isShort: boolean; shelf: string | null };

/**
 * Picks one YouTube video: from the videos already on the site (opens on the
 * `shelf` given), or from a pasted link. Posts the video's id as `name` and
 * "1" as `${name}Short` when it's a Short, so it plays the right shape.
 */
export function VideoPicker({
  name,
  videos,
  defaultId,
  defaultShort = false,
  shelf,
}: {
  name: string;
  videos: PickableVideo[];
  defaultId: string | null;
  defaultShort?: boolean;
  shelf?: string;
}) {
  const [id, setId] = useState(defaultId ?? "");
  const [short, setShort] = useState(defaultShort);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState(shelf && videos.some((v) => v.shelf === shelf) ? shelf : "");
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const picked = videos.find((v) => v.youtubeId === id);
  const list = filter ? videos.filter((v) => v.shelf === filter) : videos;

  function choose(youtubeId: string, isShort: boolean) {
    setId(youtubeId);
    setShort(isShort);
    setOpen(false);
    setError("");
    setLink("");
  }

  function takePasted() {
    const parsed = parseYouTubeId(link);
    if (!parsed) return setError("That doesn't look like a YouTube link.");
    const known = videos.find((v) => v.youtubeId === parsed);
    choose(parsed, known ? known.isShort : link.includes("/shorts/"));
  }

  return (
    <div>
      <input type="hidden" name={name} value={id} />
      <input type="hidden" name={`${name}Short`} value={short ? "1" : ""} />
      {id ? (
        <div className="rf-card flex max-w-md items-center gap-3 p-3">
          <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-btn bg-black">
            <img src={youtubeThumb(id)} alt="" className="absolute inset-0 h-full w-full object-cover" />
          </div>
          <div className="min-w-0">
            <p className="text-fg line-clamp-2 text-[14px] font-semibold">{picked?.title ?? "A YouTube video"}</p>
            <p className="text-fg-muted mt-0.5 text-[12.5px]">{short ? "Short" : "Video"}</p>
          </div>
        </div>
      ) : (
        <p className="text-fg-faint text-[13px]">No video picked yet.</p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => setOpen((o) => !o)} className="rf-btn rf-btn-secondary rf-btn-md h-11">
          <YouTubeIcon size={18} /> {open ? "Close" : id ? "Change video" : "Pick a video"}
        </button>
        {id && (
          <button type="button" onClick={() => choose("", false)} className="rf-btn rf-btn-ghost rf-btn-md h-11">
            <TrashIcon size={18} /> Remove
          </button>
        )}
      </div>

      {open && (
        <div className="rf-card mt-3 p-3">
          {SITE.shelves.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {[{ key: "", title: "All" }, ...SITE.shelves].map((s) => (
                <button
                  key={s.key || "all"}
                  type="button"
                  onClick={() => setFilter(s.key)}
                  aria-pressed={filter === s.key}
                  className={`rf-btn h-9 px-3.5 text-[12.5px] ${filter === s.key ? PILL_ON : "rf-btn-secondary text-fg-dim"}`}
                >
                  {s.title}
                </button>
              ))}
            </div>
          )}
          {list.length ? (
            <div className="grid max-h-[26rem] grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">
              {list.map((v) => (
                <button
                  key={v.youtubeId}
                  type="button"
                  onClick={() => choose(v.youtubeId, v.isShort)}
                  className={`group rounded-btn p-1.5 text-left transition-colors hover:bg-wash-3 ${v.youtubeId === id ? "bg-accent-wash outline-2 outline-accent" : ""}`}
                >
                  <span className="relative block aspect-video overflow-hidden rounded-[6px] bg-black">
                    <img src={youtubeThumb(v.youtubeId)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                  </span>
                  <span className="text-fg-dim mt-1.5 line-clamp-2 block text-[12px] leading-snug">{v.title}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-fg-muted px-1 py-4 text-[13px]">No videos here yet. Paste a link instead.</p>
          )}
          <div className="mt-3 flex gap-2">
            <input
              value={link}
              onChange={(e) => setLink(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  takePasted();
                }
              }}
              placeholder="Or paste a YouTube link"
              className="rf-field"
            />
            <button type="button" onClick={takePasted} className="rf-btn rf-btn-secondary h-[46px] shrink-0 px-5">
              Use it
            </button>
          </div>
          {error && <p className="text-danger mt-2 text-[13px] font-semibold">{error}</p>}
        </div>
      )}
    </div>
  );
}
