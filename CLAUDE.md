# redfiredean.com + bluefiredevon.com

Two brothers' sites from ONE codebase. Dean's (redfiredean.com): his browser games, his YouTube videos and his game reviews. Devon's (bluefiredevon.com): his YouTube videos on Trick Shots and Games shelves, and his Trick Shot Challenge. Both kids are young. Anything they see (the admin, the publish-game skill, error messages) must be simple, friendly and jargon-free.

@AGENTS.md

## Two sites, one codebase
`NEXT_PUBLIC_SITE` (`dean`, the default, or `devon`) picks the site at build time. It's set per Vercel project and inlined into client code too. **Everything that differs between the sites lives in `src/lib/sites.ts`**: name, domain, YouTube channel, GitHub user, nav sections, playlist shelves, the logo's colours, the smoke dye, the share image colours, and the CSS colour-dial overrides (set as inline styles on `<html>`). Editable text is per site in `src/lib/site.ts` (`DEAN_TEXT` / `DEVON_TEXT`).

All design (components, `red-fire.css`, tokens, motion) is shared, so a design change lands on both sites. Never hardcode a colour, name or domain at a call site: put it in `sites.ts`. Sections a site doesn't have (`hasSection`) 404 on its full pages, and their modals render nothing.

- **Vercel projects:** `redfiredean` and `bluefiredevon`, each with its own Neon database, Blob store and env vars. Same `ADMIN_PASSWORD`, separate `SESSION_SECRET`.
- **Deploys:** one push to `main` builds and deploys both (a matrix in `deploy.yml`, each site with its own project-scoped token: `VERCEL_TOKEN` / `VERCEL_TOKEN_DEVON`, and project ids `VERCEL_PROJECT_ID` / `VERCEL_PROJECT_ID_DEVON`). Deploys upload with `--archive=tgz`: Hobby caps file uploads at 5,000 a day, and per-file uploads of two sites hit it.
- **Schema changes go to BOTH databases:** `npm run db:push` (Dean) and `npm run db:push:devon`.
- **Local Devon:** `npm run dev:devon` / `build:devon` read `.env.devon.local` (pull it with `vercel env pull .env.devon.local` linked to `bluefiredevon`). Run one dev server at a time from this folder.

## Stack
Next.js 16 (App Router, `cacheComponents` on), React 19, Tailwind v4, Drizzle + Neon Postgres, Vercel Blob for uploaded images. Deployed to Vercel (Personal Projects team) by `.github/workflows/deploy.yml` on push to `main`.

## How content flows
- **Games (Dean).** `src/lib/sync.ts` lists `github.com/redfiredean` repos. A new repo becomes a `games` row. If it has a `redfire.json` (written by the `/publish-game` skill), its title, description and platforms are applied and it shows. Without one it starts hidden. After a row exists the admin owns it, and the sync never overwrites edits.
- **Videos.** Same file. It reads the channel's public RSS feed (latest 15) and inserts new videos. Older ones can be added by link in the admin. On a site with `shelves` (Devon's), it also reads each shelf's playlist feed: new videos are inserted on that shelf, and videos on no shelf are filed onto it. A shelf set in the admin is never overwritten.
- **Trick Shot Challenge (Devon).** The `challenges` table: title, description, thumbnail, the result video and the how-to video (YouTube ids plus a Short flag), and ordered `steps` and `rules` text arrays. Edited only in the admin (`ListEditor` and `VideoPicker` in `components/admin/fields.tsx`). `scripts/seed-devon.ts` added the example "Staircase Cup Drop".
- **Triggers.** `POST /api/sync` (throttled to 1/min, public): a beacon on every public page, the skill after publishing, and the admin's "Check now". There's also a daily Vercel cron (`GET`, `CRON_SECRET`).
- **Caching.** All public reads in `src/lib/content.ts` are `'use cache'` under the single `content` tag. Admin actions call `updateTag`, and sync calls `revalidateTag(..., { expire: 0 })`.
- **Fun facts.** `src/lib/game-stats.ts` reads each game's repo (lines of code, saves, days, languages) from GitHub, cached for days under the same tag. 3 API calls a game, anonymous unless `GITHUB_TOKEN` is set. On failure `FunFacts` just hides.
- **Video stats.** `src/lib/video-stats.ts`: the YouTube Data API when `YOUTUBE_API_KEY` is set (views, likes, comments, length). Without it: the watch page, then the channel feed (latest 15) for views and likes. Cached for hours; on failure `VideoFacts` hides.

## Modals
A game, video, review or challenge clicked inside the site opens as a modal over the page; a refresh or shared link opens the full page. It's Next's parallel + intercepting routes: `src/app/(site)/@modal/(.)games/[slug]` etc. `@modal/[...catchAll]` and `@modal/page.tsx` return null so any other navigation closes it. Both versions render the same bodies from `components/details.tsx`, so edit content there (the modal passes `share={false}`; its toolbar has Share).

`ModalFrame` (scrim, panel, open/close motion) lives in each kind's `layout.tsx`, so it stays mounted through next/previous; the page supplies `ModalToolbar` + `ModalBody`. The modal pages use `generateStaticParams` and `instant = false`: blocking keeps the current item on screen until the next is ready, so swaps never flash a skeleton. Don't "fix" Next's URL-data warning with a `<Suspense>` around the page, which brings the flash back. Next/previous use `router.replace`, so one Back always returns to the list.

Next keeps pages you leave alive but hidden. Anything that makes sound must reset in an effect cleanup (`GamePlayer` and `VideoPlayer` do), or it keeps playing out of sight.

## Fire sound
`lib/music.ts`: a looping crackling fire (`public/sounds/fire.m4a`, 64kbps mono AAC, streamed) at 50% through a Web Audio gain node. It lives outside React, so it carries across pages. `autoStart` plays it on the first click, tap or key (browsers block sound before that); the flame button's "off" is remembered in localStorage. Starting a game or a video calls `stopMusic()`, and their buttons carry `data-no-autosound` so a first click there doesn't start the fire.

## Admin
`/admin` uses one password (`ADMIN_PASSWORD` env). The session cookie is HMAC-signed with `SESSION_SECRET + ADMIN_PASSWORD`, so changing the password logs every device out. `src/proxy.ts` is only the fast redirect. Every admin page and server action calls `requireAdmin()` itself. Editable site text is declared in `src/lib/site.ts` (`TEXT_GROUPS`, per site), and the Words page renders from it.

## Design
**The ScreenSpace AI design kit, with a red accent (blue on Devon's site, via `sites.ts`).** The kit files are vendored from `~/Projects/screenspace-ai`, the source of truth:
- `src/styles/tokens.css` and `src/app/globals.css`. The only changes are the accent dials (`--accent-l/c/h`) and the brand pair (`--brand-from/--brand-to`). Each file's first line records the upstream commit.
- `signature-background.tsx`, plus `smoke-background.tsx` and `lib/motion.ts` (via screenspace-admin's copies).

**Logo.** Each kid's flame artwork: `public/logo/<site>.webp` (320px, what `FlameMark` shows) and `assets/logo-<site>.png` (660px, read by `lib/logo-file.ts` for the share image, favicon and Apple icon). The sources are `~/Pictures/Red Fire/Red Fire 3.0.png` and `Blue Fire.png`; re-export both sizes if they change. `FlameMark mono` (white, for brand-coloured grounds) is the traced vector outline in `lib/flame.ts`, which matches the artwork's shape.

screenspace-admin's own tokens and globals lag upstream. Don't vendor those.

Don't restyle at call sites. Change a dial in tokens.css, or a recipe in `src/styles/red-fire.css`, where each recipe names the ScreenSpace primitive it copies (button, field, PageFrame eyebrow, keynote stage).

**Background stack.** `HomeGround` is ScreenSpace's home ground as written: a solid ground, then the WebGL smoke, then `.home-dot-grid`, all at z -1 and stacked by DOM order. The smoke only shows through the grid's pinholes, as dots. `.home-dot-grid` also switches off the signature background's blurred blobs.

Keep `backdrop-blur` over the smoke to small areas: it recomputes every frame the smoke moves. The deliberate ones are the 64px header strip, `.rf-frost` panels, `.rf-field`, the see-through buttons (`.rf-btn-secondary`, `.rf-btn-ghost`) and the cards (`.rf-card-link`, 74% opaque). A hovered card gets its own blurred smoke: `CardSmoke` runs ONE contained `SmokeBackground` and moves its canvas into whichever card, or `.rf-smoke-host` button (nav links, the flame sound button, hero Watch on YouTube, Fullscreen, footer buttons), is under the pointer, with smaller puffs in a button (browsers cap a page at ~16 WebGL contexts, so never one per card). The modal scrim blurs too, but the smoke parks while a modal is open (`lib/overlay.ts`). The phone menu sheet stays solid. The faint fire in the nav bar and along the footer's foot (`FireBand`, `.rf-fire`) is a row of teardrop flames animating transform and opacity only, under one blur on a composited layer. The smoke's dye is the logo's red and orange (`fireColor`), and its other departure from upstream is touch input on the public site. The admin passes `touch={false}` and only runs the smoke on wide screens, like screenspace-admin.

**Motion.** Public pages use the keynote's staged entrance: `<Stage>` + `<Words>` + `.st-*` classes. Card grids use `<Stage items>`, which reveals each card as it comes into view (a fraction of a tall grid sits below the fold on phones). The nav pill is measured inside the nav and only moves sideways; a `layoutId` pill slid vertically after scrolling. The admin uses Motion with the kit's presets (`riseIn` rows with `layout` for reorder, `authStepContainer` login, PageFrame `menu-in` headers).

## SEO / AEO (all automatic)
The share image (`app/opengraph-image.tsx`) is drawn from the site's pieces and Dean's homepage headline, in Poppins from `assets/` (read at module load so the image stays static). Everything below is generated from the database:
- `sitemap.ts`, `robots.ts` (AI crawlers allowed) and `/llms.txt`.
- schema.org JSON-LD via `lib/seo.tsx`: VideoGame, VideoObject, Review, Person, ItemList and BreadcrumbList.

Every admin save and every sync that finds something new pings IndexNow (`lib/indexnow.ts`). That covers Bing, which also feeds ChatGPT search and Copilot. Google reads the sitemap.

## Commands
- `npm run dev`. Env comes from `vercel env pull .env.local`.
- `npm run db:push` applies schema changes to Neon.
- `npx tsx --env-file=.env.local scripts/seed.ts` is the one-time import plus descriptions for Dean's original games.
- `npm run dev:devon`, `npm run build:devon`, `npm run db:push:devon`: the same against Devon's site.
