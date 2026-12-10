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

## Admin
`/admin` uses one password (`ADMIN_PASSWORD` env). The session cookie is HMAC-signed with `SESSION_SECRET + ADMIN_PASSWORD`, so changing the password logs every device out. `src/proxy.ts` is only the fast redirect. Every admin page and server action calls `requireAdmin()` itself. Editable site text is declared in `src/lib/site.ts` (`TEXT_GROUPS`), and the Words page renders from it.

## Design
**The ScreenSpace AI design kit, with a red accent.** The kit files are vendored from `~/Projects/screenspace-admin` (its synced copy of ScreenSpace AI):
- `src/styles/tokens.css` and `src/app/globals.css`. The only changes are the accent dials (`--accent-l/c/h`) and the brand pair (`--brand-from/--brand-to`).
- `components/smoke-background.tsx`, `signature-background.tsx` and `lib/motion.ts`.

Don't restyle at call sites. Change a dial in tokens.css, or a recipe in `src/styles/red-fire.css`, where each recipe names the ScreenSpace primitive it copies (button, field, PageFrame eyebrow, keynote stage).

**Background stack.** Signature blobs (-3), WebGL smoke (-2, fire hues, touch on), dot grid (-1). The admin uses screenspace-admin's ground instead: solid ground, smoke on wide screens only, `.home-dot-grid`.

**Motion.** Public pages use the keynote's staged entrance: `<Stage>` + `<Words>` + `.st-*` classes. The admin uses Motion with the kit's presets (`riseIn` rows with `layout` for reorder, `authStepContainer` login, PageFrame `menu-in` headers).

## SEO / AEO (all automatic)
Everything below is generated from the database:
- `sitemap.ts`, `robots.ts` (AI crawlers allowed) and `/llms.txt`.
- schema.org JSON-LD via `lib/seo.tsx`: VideoGame, VideoObject, Review, Person, ItemList and BreadcrumbList.

Every admin save and every sync that finds something new pings IndexNow (`lib/indexnow.ts`). That covers Bing, which also feeds ChatGPT search and Copilot. Google reads the sitemap.

## Commands
- `npm run dev`. Env comes from `vercel env pull .env.local`.
- `npm run db:push` applies schema changes to Neon.
- `npx tsx --env-file=.env.local scripts/seed.ts` is the one-time import plus descriptions for the original games.
