/**
 * The site's background sound: a crackling fire on a loop, faded in and out
 * through a Web Audio gain node (iPhone Safari ignores `audio.volume`, a gain
 * node works everywhere). It lives at module level, outside React, so it keeps
 * playing while the site swaps pages and modals underneath it.
 *
 * It starts on its own where the browser lets it. Browsers block sound until
 * the visitor has clicked, tapped or pressed a key (Chrome waives that for
 * sites someone visits a lot), so `autoStart` tries at once and otherwise
 * starts on the first click, tap or key press anywhere. Turning it off with
 * the button is remembered on this device, so it stays off next visit.
 * Games and videos call `stopMusic()` so two soundtracks never play at once;
 * that pause isn't remembered.
 */

const SRC = "/sounds/fire.m4a";
const VOLUME = 0.5;
const FADE_IN = 2;
const FADE_OUT = 0.9;
const KEY = "rf-sound";

type Listener = () => void;

let playing = false;
let audio: HTMLAudioElement | null = null;
let ctx: AudioContext | null = null;
let gain: GainNode | null = null;
let stopTimer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<Listener>();

function emit() {
  for (const l of listeners) l();
}

function turnedOff() {
  try {
    return localStorage.getItem(KEY) === "off";
  } catch {
    return false;
  }
}

function remember(on: boolean) {
  try {
    if (on) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, "off");
  } catch {}
}

function ensureGraph() {
  if (audio && ctx && gain) return;
  audio = new Audio(SRC);
  audio.loop = true;
  // Streams as it plays; nothing downloads until the sound starts.
  audio.preload = "none";
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  ctx = new AC();
  gain = ctx.createGain();
  gain.gain.value = 0;
  ctx.createMediaElementSource(audio).connect(gain).connect(ctx.destination);
}

function ramp(to: number, seconds: number) {
  if (!ctx || !gain) return;
  const now = ctx.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setValueAtTime(gain.gain.value, now);
  gain.gain.linearRampToValueAtTime(to, now + seconds);
}

/** Resolves true if the sound is now playing, false if the browser blocked it. */
export async function startMusic(): Promise<boolean> {
  ensureGraph();
  clearTimeout(stopTimer);
  try {
    await ctx!.resume();
    await audio!.play();
  } catch {
    playing = false;
    emit();
    return false;
  }
  // A context the browser still holds suspended plays nothing.
  if (ctx!.state !== "running") {
    audio!.pause();
    return false;
  }
  playing = true;
  emit();
  ramp(VOLUME, FADE_IN);
  return true;
}

/** Fades the sound out. `remember` is for the visitor's own "off". */
export function stopMusic({ remember: keep = false }: { remember?: boolean } = {}) {
  if (keep) remember(false);
  if (!playing) return;
  playing = false;
  emit();
  ramp(0, FADE_OUT);
  clearTimeout(stopTimer);
  stopTimer = setTimeout(() => audio?.pause(), FADE_OUT * 1000 + 50);
}

/** The header button: the visitor's choice, remembered either way. */
export function toggleMusic() {
  if (playing) {
    stopMusic({ remember: true });
  } else {
    remember(true);
    void startMusic();
  }
}

export function subscribeMusic(l: Listener) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export const isMusicPlaying = () => playing;
export const musicServerSnapshot = () => false;

/* The events that count as the visitor "doing something", which is what
   browsers require before sound: a click or tap, or a key. */
const GESTURES = ["pointerdown", "pointerup", "touchend", "keydown"] as const;

/**
 * Starts the sound unless the visitor turned it off: at once if the browser
 * allows it, otherwise on the first click, tap or key press. A gesture on the
 * sound button itself, or one that starts a game or video, is left alone.
 */
export function autoStart() {
  if (turnedOff()) return () => {};
  let done = false;
  const cleanup = () => {
    done = true;
    for (const t of GESTURES) window.removeEventListener(t, onGesture, true);
  };
  const onGesture = (e: Event) => {
    if (done || turnedOff()) return cleanup();
    const el = e.target as Element | null;
    if (el?.closest?.("[data-music-toggle], [data-no-autosound]")) return;
    if (e instanceof KeyboardEvent && e.key === "Escape") return;
    void startMusic().then((ok) => ok && cleanup());
  };
  for (const t of GESTURES) window.addEventListener(t, onGesture, { capture: true, passive: true });
  // Try straight away only if this page has already been clicked (Chrome also
  // lets frequent visitors through); an untouched page can't play, and trying
  // only earns a console warning.
  if (navigator.userActivation?.hasBeenActive !== false) void startMusic().then((ok) => ok && cleanup());
  return cleanup;
}
