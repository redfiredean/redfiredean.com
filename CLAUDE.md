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
A port of ScreenSpace AI's "Graphite" dark system (`globals.css` DIALS block), with the accent moved from purple to fire red. Poppins display, Geist text. Page titles use the "Red Fire" eyebrow above the section name. Built for touch first: 44px+ tap targets and 17px inputs so iPad Safari doesn't zoom.

## Commands
- `npm run dev`. Env comes from `vercel env pull .env.local`.
- `npm run db:push` applies schema changes to Neon.
- `npx tsx --env-file=.env.local scripts/seed.ts` is the one-time import plus descriptions for the original games.
