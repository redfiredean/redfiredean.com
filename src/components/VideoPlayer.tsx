"use client";

import { useEffect, useRef, useState } from "react";
import { stopMusic } from "@/lib/music";
import { PlayIcon } from "./icons";

const YT_ORIGIN = "https://www.youtube-nocookie.com";

/**
 * A YouTube video behind its own picture. YouTube's player only loads on the
 * first tap, so before that there's no title bar, "copy link" or "Watch on
 * YouTube" button over the picture, and the page stays fast. Once it plays,
 * YouTube hides its buttons until someone hovers or pauses (we can't remove
 * them inside its player).
 *
 * Captions start off: `cc_load_policy=0`, then the player API's
 * `unloadModule("captions")` once it's playing, for viewers whose YouTube
 * account turns captions on everywhere.
 */
export function VideoPlayer({ id, title, short = false }: { id: string; title: string; short?: boolean }) {
  const [playing, setPlaying] = useState(false);
  const [thumb, setThumb] = useState(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`);
  const frame = useRef<HTMLIFrameElement>(null);

  // Next keeps a page (or modal) you leave alive but hidden, so it comes back
  // instantly. Effects clean up when it hides: back to the picture, so a
  // closed video never keeps talking out of sight.
  useEffect(() => () => setPlaying(false), []);

  useEffect(() => {
    if (!playing) return;
    const send = (func: string, args: unknown[] = []) =>
      frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args, id: 1, channel: "widget" }), YT_ORIGIN);
    const captionsOff = () => send("unloadModule", ["captions"]);

    function onMessage(e: MessageEvent) {
      if (e.origin !== YT_ORIGIN || e.source !== frame.current?.contentWindow) return;
      let data: { event?: string; info?: { playerState?: number } };
      try {
        data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
      } catch {
        return;
      }
      if (data.event === "onReady") captionsOff();
      // 1 = playing: captions load with playback, and the music should be off.
      if (data.info?.playerState === 1) {
        captionsOff();
        stopMusic();
      }
    }
    window.addEventListener("message", onMessage);
    // Ask the player to report its state to us.
    const hello = () => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), YT_ORIGIN);
    const el = frame.current;
    el?.addEventListener("load", hello);
    const timers = [600, 1500, 3000].map((ms) => setTimeout(() => (hello(), captionsOff()), ms));
    return () => {
      window.removeEventListener("message", onMessage);
      el?.removeEventListener("load", hello);
      timers.forEach(clearTimeout);
    };
  }, [playing]);

  const params = new URLSearchParams({
    autoplay: "1",
    rel: "0",
    playsinline: "1",
    cc_load_policy: "0",
    iv_load_policy: "3",
    enablejsapi: "1",
  });

  return (
    <div className={`rf-card relative mx-auto overflow-hidden bg-black shadow-card ${short ? "aspect-[9/16] max-w-sm" : "aspect-video"}`}>
      {playing ? (
        <iframe
          ref={frame}
          src={`${YT_ORIGIN}/embed/${id}?${params}`}
          title={title}
          className="absolute inset-0 h-full w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          data-no-autosound
          onClick={() => {
            stopMusic();
            setPlaying(true);
          }}
          className="group absolute inset-0 grid place-items-center"
          aria-label={`Play ${title}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={thumb}
            alt=""
            className="absolute inset-0 h-full w-full object-cover transition-[scale] duration-500 ease-spring group-hover:scale-[1.03]"
            onLoad={(e) => {
              // A video without a big thumbnail gets YouTube's 120px grey stand-in.
              if (e.currentTarget.naturalWidth <= 120) setThumb(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
            }}
            onError={() => setThumb(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`)}
          />
          <span aria-hidden className="absolute inset-0 bg-black/15 transition-colors group-hover:bg-black/5" />
          <span className="relative grid size-20 place-items-center rounded-full bg-[image:var(--grad-press)] text-white shadow-glow-hover transition-[scale] duration-300 ease-spring group-hover:scale-110 group-active:scale-95">
            <PlayIcon size={32} />
          </span>
        </button>
      )}
    </div>
  );
}
