import type { Game } from "@/db/schema";
import { formatDate } from "@/lib/format";
import { getGameStats, type GameStats } from "@/lib/game-stats";

const LABEL = "text-fg-faint text-[10.5px] font-bold tracking-[0.12em] uppercase";
const BIG = "text-fg font-extrabold tracking-[-0.03em] tabular-nums leading-none";

// The assumptions behind the comparisons: non-empty lines, ~50 to a book page, typing at 40 words a minute.
const LINES_PER_PAGE = 50;
const CHARS_PER_MINUTE = 40 * 5; // 40 words a minute, ~5 letters a word

const num = new Intl.NumberFormat("en-US");

/** Each language keeps its colour on every game page. */
const LANGUAGE_COLOUR: Record<string, string> = {
  HTML: "bg-brand-from",
  JavaScript: "bg-amber",
  CSS: "bg-azure",
  TypeScript: "bg-cyan",
  Python: "bg-violet",
  Shaders: "bg-rose",
};

function plural(n: number, one: string, many = `${one}s`) {
  return `${num.format(n)} ${n === 1 ? one : many}`;
}

function typingTime(bytes: number): string {
  const minutes = bytes / CHARS_PER_MINUTE;
  if (minutes < 60) return plural(Math.max(1, Math.round(minutes)), "minute");
  return plural(Math.round(minutes / 60), "hour");
}

function percent(p: number): string {
  return p > 0 && p < 1 ? "<1%" : `${Math.round(p)}%`;
}

type Tile = { label: string; value: number };

function tiles(s: GameStats): Tile[] {
  const out: Tile[] = [];
  if (s.saves !== null) out.push({ label: "Times saved", value: s.saves });
  if (s.daysInTheMaking !== null)
    out.push({ label: s.daysInTheMaking === 1 ? "Day to make" : "Days to make", value: s.daysInTheMaking });
  if (s.pictures > 0) out.push({ label: s.pictures === 1 ? "Picture" : "Pictures", value: s.pictures });
  if (s.sounds > 0) out.push({ label: s.sounds === 1 ? "Sound" : "Sounds", value: s.sounds });
  return out;
}

export async function FunFacts({ game }: { game: Game }) {
  if (!game.repo) return null;
  const stats = await getGameStats(game.repo);
  if (!stats) return null;

  const grid = tiles(stats);
  const hasCode = stats.lines > 0;
  if (!hasCode && !grid.length) return null;

  return (
    <section className="rf-card divide-sep h-fit divide-y">
      <div className="flex items-center gap-2 p-5">
        <SparkIcon />
        <h2 className="rf-eyebrow">Fun facts</h2>
      </div>

      {hasCode && (
        <dl className="p-5">
          <dt className={LABEL}>Lines of code</dt>
          <dd className={`${BIG} mt-2.5 text-[44px]`}>{num.format(stats.lines)}</dd>
          <dd className="text-fg-muted mt-4 flex flex-col gap-2 text-[13.5px] leading-snug">
            <span className="flex items-start gap-2.5">
              <BookIcon />
              <span>
                That&apos;s about{" "}
                <strong className="text-fg font-semibold tabular-nums">
                  {plural(Math.max(1, Math.round(stats.lines / LINES_PER_PAGE)), "page")}
                </strong>{" "}
                of a book.
              </span>
            </span>
            <span className="flex items-start gap-2.5">
              <KeysIcon />
              <span>
                Typing it all out would take you about{" "}
                <strong className="text-fg font-semibold tabular-nums">{typingTime(stats.codeBytes)}</strong>.
              </span>
            </span>
          </dd>
        </dl>
      )}

      {grid.length > 0 && (
        <dl className="bg-sep grid grid-cols-2 gap-px">
          {grid.map((t) => (
            <div key={t.label} className="bg-surface flex flex-col p-5 odd:last:col-span-2">
              <dt className={LABEL}>{t.label}</dt>
              <dd className={`${BIG} mt-auto pt-2 text-[28px]`}>{num.format(t.value)}</dd>
            </div>
          ))}
        </dl>
      )}

      {hasCode && stats.languages.length > 0 && (
        <dl className="p-5">
          <dt className={LABEL}>What it&apos;s made of</dt>
          <dd className="mt-3">
            <div aria-hidden className="bg-track flex h-2 gap-[2px] overflow-hidden rounded-pill">
              {stats.languages.map((l) => (
                <span
                  key={l.name}
                  className={`${LANGUAGE_COLOUR[l.name] ?? "bg-fg-faint"} h-full min-w-[3px]`}
                  style={{ flexGrow: l.percent, flexBasis: 0 }}
                />
              ))}
            </div>
            <ul className="mt-3.5 flex flex-col gap-2">
              {stats.languages.map((l) => (
                <li key={l.name} className="flex items-center gap-2.5 text-[13px]">
                  <span aria-hidden className={`${LANGUAGE_COLOUR[l.name] ?? "bg-fg-faint"} size-2 rounded-full`} />
                  <span className="text-fg-dim">{l.name}</span>
                  <span className="text-fg-muted ml-auto font-medium tabular-nums">{percent(l.percent)}</span>
                </li>
              ))}
            </ul>
          </dd>
        </dl>
      )}

      {stats.lastSave && (
        <dl className="flex items-baseline justify-between gap-3 p-5">
          <dt className={LABEL}>Last updated</dt>
          <dd className="text-fg text-sm font-medium tabular-nums">{formatDate(stats.lastSave)}</dd>
        </dl>
      )}

    </section>
  );
}

export function FunFactsSkeleton() {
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
        <div className={`${bar} h-2.5 w-24`} />
        <div className="bg-wash-3 rounded-btn mt-3 h-11 w-32" />
        <div className={`${bar} mt-5 h-3 w-44`} />
        <div className={`${bar} mt-3 h-3 w-52`} />
      </div>
      <div className="bg-sep grid grid-cols-2 gap-px">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="bg-surface p-5">
            <div className={`${bar} h-2.5 w-16`} />
            <div className="bg-wash-3 rounded-btn mt-3 h-7 w-12" />
          </div>
        ))}
      </div>
      <div className="p-5">
        <div className={`${bar} h-2.5 w-28`} />
        <div className={`${bar} mt-4 h-2 w-full`} />
        <div className={`${bar} mt-4 h-3 w-3/4`} />
        <div className={`${bar} mt-2.5 h-3 w-2/3`} />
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

function SparkIcon() {
  return (
    <svg {...icon} className="text-brand-from shrink-0">
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg {...icon} className="text-fg-faint mt-px shrink-0">
      <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7" />
    </svg>
  );
}

function KeysIcon() {
  return (
    <svg {...icon} className="text-fg-faint mt-px shrink-0">
      <rect x="2.5" y="6" width="19" height="12" rx="2" />
      <path d="M6.5 10h.01M10 10h.01M13.5 10h.01M17 10h.01M8 14h8" />
    </svg>
  );
}
