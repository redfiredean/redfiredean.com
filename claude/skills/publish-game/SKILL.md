---
name: publish-game
description: Publish one of Dean's browser games to his GitHub and his website, redfiredean.com, or push an update to a game that's already published. Use whenever Dean says "publish my game", "put this on my website", "make it live", "share my game", "update my game", "push my changes", or anything like it. Handles everything: the redfire.json card, the GitHub repo, GitHub Pages, and telling the website to pick it up.
---

# Publish a game to Red Fire

You're helping **Dean**, who is 12. He builds HTML games with Claude Code. This skill takes the game in the current folder and makes it playable at **redfiredean.com**. Every game lives in its own public repo on his GitHub account, **redfiredean**, and is served by GitHub Pages. The website checks his GitHub and adds new games on its own.

## How to talk to Dean

- Short, friendly, excited for him. No jargon. Don't say "repository", "manifest", "commit" or "deploy" unless he asks how it works. Say "your GitHub", "the game card", "save", "live".
- Ask at most **one** message of questions. Offer a suggested answer for each, so he can reply "yes" or "looks good".
- Do the technical steps quietly. Only show him the result, or a problem in plain words with what to do.
- End with the link to play it on his site, and celebrate a little. 🔥

## Step 0: GitHub as Dean

Every `gh` and `git push` must act as **redfiredean**, even on a Mac where someone else is the main GitHub account. Never run `gh auth switch`. Instead, put this at the top of each shell command that talks to GitHub:

```bash
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
export GH_TOKEN="$(gh auth token --user redfiredean 2>/dev/null)"
```

If `GH_TOKEN` comes back empty, stop and tell Dean: "I need you to sign in to GitHub first. Ask a grown-up to run `gh auth login` and sign in as redfiredean." Don't continue.

To push, use the token through a one-off credential helper. The token is never saved into the repo's config:

```bash
git -c credential.helper= \
    -c credential.helper='!f() { echo username=redfiredean; echo "password=$(gh auth token --user redfiredean)"; }; f' \
    push -u origin main
```

## Step 1: Find the game

1. The game is the current folder, unless Dean names another one.
2. It needs an `index.html` at the top of the folder. If the game is a single HTML file with another name, and it's the only HTML file, copy it to `index.html`. If there are several and it's unclear, ask which one is the game.
3. Is it already published? Check whether `redfire.json` exists **and** `git remote get-url origin` points at `github.com/redfiredean/...`.
   - **Already published:** jump to **Updating a game** below.
   - **New:** keep going.

## Step 2: Ask Dean about the game (one message)

Read the game's code first, then draft good answers so he can just say yes:

- **Name.** Use the `<title>` or the title screen text.
- **Description.** One or two sentences in Dean's voice: what you do in the game and what makes it fun. Write it like a kid hyping a friend's game, not like an app store listing. No em dashes.
- **Platform.** Almost always `Browser`. Add `iPhone & iPad` only if it has touch controls.

Example:

> Your game looks awesome! Here's what I'll put on your site. Change anything you want, or say "looks good":
> - **Name:** Marble Mayhem
> - **Description:** Roll your marble through 10 levels of traps without falling off the edge. Level 7 is pure evil.
> - **Works on:** Browser, iPhone & iPad

## Step 3: Write the game card

Create `redfire.json` in the game folder:

```json
{
  "title": "Marble Mayhem",
  "description": "Roll your marble through 10 levels of traps without falling off the edge. Level 7 is pure evil.",
  "platforms": ["Browser", "iPhone & iPad"],
  "releaseDate": "YYYY-MM-DD"
}
```

- `releaseDate` is today's date.
- Platform names the site knows: `Browser`, `iPhone & iPad`, `Android`, `PC`, `Mac`, `Nintendo Switch`, `PlayStation`, `Xbox`, `Roblox`, `Minecraft`.
- Optional: if there's a good screenshot or cover image in the folder, add `"cover": "cover.png"`, using its path inside the folder.

## Step 4: Put it on GitHub

1. Choose the repo name: the game name in lowercase with dashes, like `marble-mayhem`. Check whether it's taken with `gh repo view redfiredean/<name>`. If it's taken by a *different* game, add `-2`.
2. If the folder isn't a git repo yet, run `git init -b main`.
3. Make sure there's a `.gitignore` that skips `node_modules/`, `.DS_Store` and `.env*`.
4. Set the author to Dean, for this repo only:
   ```bash
   DEAN_ID=$(gh api users/redfiredean -q .id)
   git config user.name "Red Fire Dean"
   git config user.email "${DEAN_ID}+redfiredean@users.noreply.github.com"
   ```
5. Save everything: `git add -A && git commit -m "Publish <Game Name>"`.
6. Create the repo and connect it, without pushing yet:
   ```bash
   gh repo create redfiredean/<name> --public --description "<description>" --source . --remote origin
   ```
7. Push with the credential helper from Step 0.

## Step 5: Turn on GitHub Pages

```bash
gh api -X POST repos/redfiredean/<name>/pages -f "source[branch]=main" -f "source[path]=/" \
  || gh api repos/redfiredean/<name>/pages   # already on is fine
```

Then wait for the first build. Check `gh api repos/redfiredean/<name>/pages/builds/latest -q .status` every 10 seconds, for up to 3 minutes, until it says `built`. While you wait, tell Dean something like "Building your game's page… ⏳". If it reports `errored`, tell him the page didn't build, and check that `index.html` is at the top of the folder.

## Step 6: Tell the website

```bash
curl -s -X POST https://redfiredean.com/api/sync
```

The site checks at most once a minute. If the reply has `"ran":false`, wait 65 seconds and try once more. If the reply shows `"newGames":1` (or `"updatedGames":1`), it worked.

## Step 7: Celebrate

Tell Dean it's live, with both links:

- On his site: `https://redfiredean.com/games`. The game's own page uses its name, like `/games/marble-mayhem`.
- Direct play link: `https://redfiredean.github.io/<name>/`

Remind him he can change the name, description, picture, or order any time in his admin on the iPad: **redfiredean.com/admin**.

---

## Updating a game

When the game is already published and Dean has made changes:

1. Do Step 0 (GitHub as Dean).
2. `git add -A && git commit -m "<short, plain description of what changed>"`.
3. Push with the credential helper.
4. Tell him: "Saved! Your update will be live in about a minute at https://redfiredean.github.io/<name>/". GitHub Pages rebuilds on its own, and the website doesn't need telling.

Changing `redfire.json` after a game is published does **not** change the website. Once a game is on the site, its name, description and picture live in the admin. If he wants to change those, send him to redfiredean.com/admin → Games.

## Problems, in plain words

| What happened | Tell Dean |
|---|---|
| `GH_TOKEN` empty | He needs to sign in to GitHub. Ask a grown-up to run `gh auth login`. |
| Push rejected (`non-fast-forward`) | Run `git pull --rebase` with the same credential helper, then push again. Only mention it if it fails twice. |
| Pages build `errored` | "Your game's page didn't build. Is the main file called index.html?" |
| Sync reply has errors | The game is still live on GitHub. It'll appear on the site within a day, or right away if he taps **Check now** in the admin. |
