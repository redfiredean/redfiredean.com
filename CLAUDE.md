# redfiredean.com

Dean's site: his browser games, his YouTube videos, and his game reviews. Dean is 12. Anything he sees (the admin, the publish-game skill, error messages) must be simple, friendly and jargon-free.

@AGENTS.md

## Stack
Next.js 16 (App Router, `cacheComponents` on), React 19, Tailwind v4, Drizzle + Neon Postgres, Vercel Blob for uploaded images. Deployed to Vercel (Personal Projects team) by `.github/workflows/deploy.yml` on push to `main`.

## How content flows
- **Games.** `src/lib/sync.ts` lists `github.com/redfiredean` repos. A new repo becomes a `games` row. If it has a `redfire.json` (written by the `/publish-game` skill), its title, description and platforms are applied and it shows. Without one it starts hidden. After a row exists the admin owns it, and the sync never overwrites edits.
- **Videos.** Same file. It reads the channel's public RSS feed (latest 15) and inserts new videos. Older ones can be added by link in the admin.
- **Triggers.** `POST /api/sync` (throttled to 1/min, public): a beacon on every public page, the skill after publishing, and the admin's "Check now". There's also a daily Vercel cron (`GET`, `CRON_SECRET`).
- **Caching.** All public reads in `src/lib/content.ts` are `'use cache'` under the single `content` tag. Admin actions call `updateTag`, and sync calls `revalidateTag(..., { expire: 0 })`.
- **Fun facts.** `src/lib/game-stats.ts` reads each game's repo (lines of code, saves, days, languages) from GitHub, cached for days under the same tag. 3 API calls a game, anonymous unless `GITHUB_TOKEN` is set. On failure `FunFacts` just hides.
- **Video stats.** `src/lib/video-stats.ts`: the YouTube Data API when `YOUTUBE_API_KEY` is set (views, likes, comments, length). Without it: the watch page, then the channel feed (latest 15) for views and likes. Cached for hours; on failure `VideoFacts` hides.

## Modals
A game, video or review clicked inside the site opens as a modal over the page; a refresh or shared link opens the full page. It's Next's parallel + intercepting routes: `src/app/(site)/@modal/(.)games/[slug]` etc. `@modal/[...catchAll]` and `@modal/page.tsx` return null so any other navigation closes it. Both versions render the same bodies from `components/details.tsx`, so edit content there (the modal passes `share={false}`; its toolbar has Share).

`ModalFrame` (scrim, panel, open/close motion) lives in each kind's `layout.tsx`, so it stays mounted through next/previous; the page supplies `ModalToolbar` + `ModalBody`. The modal pages use `generateStaticParams` and `instant = false`: blocking keeps the current item on screen until the next is ready, so swaps never flash a skeleton. Don't "fix" Next's URL-data warning with a `<Suspense>` around the page, which brings the flash back. Next/previous use `router.replace`, so one Back always returns to the list.

Next keeps pages you leave alive but hidden. Anything that makes sound must reset in an effect cleanup (`GamePlayer` and `VideoPlayer` do), or it keeps playing out of sight.

## Fire sound
`lib/music.ts`: a looping crackling fire (`public/sounds/fire.m4a`, 64kbps mono AAC, streamed) at 50% through a Web Audio gain node. It lives outside React, so it carries across pages. `autoStart` plays it on the first click, tap or key (browsers block sound before that); the flame button's "off" is remembered in localStorage. Starting a game or a video calls `stopMusic()`, and their buttons carry `data-no-autosound` so a first click there doesn't start the fire.

## Admin
`/admin` uses one password (`ADMIN_PASSWORD` env). The session cookie is HMAC-signed with `SESSION_SECRET + ADMIN_PASSWORD`, so changing the password logs every device out. `src/proxy.ts` is only the fast redirect. Every admin page and server action calls `requireAdmin()` itself. Editable site text is declared in `src/lib/site.ts` (`TEXT_GROUPS`), and the Words page renders from it.

## Design
**The ScreenSpace AI design kit, with a red accent.** The kit files are vendored from `~/Projects/screenspace-ai`, the source of truth:
- `src/styles/tokens.css` and `src/app/globals.css`. The only changes are the accent dials (`--accent-l/c/h`) and the brand pair (`--brand-from/--brand-to`). Each file's first line records the upstream commit.
- `signature-background.tsx`, plus `smoke-background.tsx` and `lib/motion.ts` (via screenspace-admin's copies).

**Logo.** Dean's flame, traced to vector in `lib/flame.ts` and drawn by `FlameMark` (`mono` = white for red grounds). The favicon (`app/icon.svg`), Apple icon and share image use the same paths.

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
- `npx tsx --env-file=.env.local scripts/seed.ts` is the one-time import plus descriptions for the original games.
