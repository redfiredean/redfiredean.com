import type { Video } from "@/db/schema";
import { formatDate } from "@/lib/format";
import { getVideoStats, type VideoStats } from "@/lib/video-stats";

const LABEL = "text-fg-faint text-[10.5px] font-bold tracking-[0.12em] uppercase";
const BIG = "text-fg font-extrabold tracking-[-0.03em] tabular-nums leading-none";

const num = new Intl.NumberFormat("en-US");
const oneDecimal = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

// The comparison picks the biggest thing the views can fill at least once.
const FILLS = [
  { seats: 20_000, one: "basketball arena", many: "basketball arenas", each: "20,000 seats each" },
  { seats: 72, one: "school bus", many: "school buses", each: "72 seats each" },
  { seats: 25, one: "classroom", many: "classrooms", each: "25 kids each" },
] as const;

function plural(n: number, one: string, many = `${one}s`) {
  return `${num.format(n)} ${n === 1 ? one : many}`;
}

/** 83 → "1:23", 3723 → "1:02:03" */
function clock(total: number): string {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

type Tile = { label: string; value: string };

function tiles(s: VideoStats): Tile[] {
  const out: Tile[] = [];
  if (s.likes !== null) out.push({ label: s.likes === 1 ? "Like" : "Likes", value: num.format(s.likes) });
  if (s.comments !== null)
    out.push({ label: s.comments === 1 ? "Comment" : "Comments", value: num.format(s.comments) });
  if (s.durationSeconds !== null) out.push({ label: "Length", value: clock(s.durationSeconds) });
  if (s.likes !== null && s.views) {
    const rate = (s.likes / s.views) * 100;
    out.push({ label: "Likes per 100 views", value: rate >= 10 ? num.format(Math.round(rate)) : oneDecimal.format(rate) });
  }
  return out;
}

export async function VideoFacts({ video }: { video: Video }) {
  const stats = await getVideoStats(video.youtubeId);
  if (!stats) return null;

  const grid = tiles(stats);
  const { views } = stats;
  if (views === null && !grid.length) return null;

  const fill = views === null ? undefined : FILLS.find((f) => views >= f.seats);
  const uploaded = formatDate(video.publishedAt);

  return (
    <section className="rf-card divide-sep h-fit divide-y">
      <div className="flex items-center gap-2 p-5">
        <PlayIcon />
        <h2 className="rf-eyebrow">Video stats</h2>
      </div>

      {views !== null && (
        <dl className="p-5">
          <dt className={LABEL}>Views</dt>
          <dd className={`${BIG} mt-2.5 text-[44px]`}>{num.format(views)}</dd>
          {fill && (
            <dd className="text-fg-muted mt-4 flex items-start gap-2.5 text-[13.5px] leading-snug">
              <PeopleIcon />
              <span>
                If every view was a different person, they&apos;d fill about{" "}
                <strong className="text-fg font-semibold tabular-nums">
                  {plural(Math.round(views / fill.seats), fill.one, fill.many)}
                </strong>{" "}
                ({fill.each}).
              </span>
            </dd>
          )}
        </dl>
      )}

      {grid.length > 0 && (
        <dl className="bg-sep grid grid-cols-2 gap-px">
          {grid.map((t) => (
            <div key={t.label} className="bg-surface flex flex-col p-5 odd:last:col-span-2">
              <dt className={LABEL}>{t.label}</dt>
              <dd className={`${BIG} mt-auto pt-2 text-[28px]`}>{t.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {uploaded && (
        <dl className="flex items-baseline justify-between gap-3 p-5">
          <dt className={LABEL}>Uploaded</dt>
          <dd className="text-fg text-sm font-medium tabular-nums">{uploaded}</dd>
        </dl>
      )}
    </section>
  );
}

export function VideoFactsSkeleton() {
  const bar = "bg-wash-3 rounded-pill";
  return (
    <div
      aria-hidden
      className="rf-card divide-sep h-fit animate-pulse divide-y motion-reduce:animate-none"
    >
      <div className="p-5">
        <div className={`${bar} h-3 w-20`} />
      </div>
      <div className="p-5">
        <div className={`${bar} h-2.5 w-16`} />
        <div className="bg-wash-3 rounded-btn mt-3 h-11 w-28" />
        <div className={`${bar} mt-5 h-3 w-52`} />
      </div>
      <div className="bg-sep grid grid-cols-2 gap-px">
        {[0, 1].map((i) => (
          <div key={i} className="bg-surface p-5">
            <div className={`${bar} h-2.5 w-16`} />
            <div className="bg-wash-3 rounded-btn mt-3 h-7 w-12" />
          </div>
        ))}
      </div>
      <div className="flex justify-between p-5">
        <div className={`${bar} h-2.5 w-20`} />
        <div className={`${bar} h-3 w-24`} />
      </div>
    </div>
  );
}

const icon = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

function PlayIcon() {
  return (
    <svg {...icon} className="text-brand-from shrink-0">
      <rect x="2.5" y="5" width="19" height="14" rx="3" />
      <path d="m10 9 5 3-5 3z" />
    </svg>
  );
}

function PeopleIcon() {
  return (
    <svg {...icon} className="text-fg-faint mt-px shrink-0">
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.5a6.5 6.5 0 0 1 3 5.5" />
    </svg>
  );
}
