<p align="center">
  <a href="https://viralhooklaunch.lol"><img src="logo/viralhook/icon-180.png" width="72" alt="viralhook logo"></a>
</p>

<h1 align="center">viralhook</h1>

<p align="center">
  The wall of real 7-second launch films made with
  <a href="https://github.com/atharvamhaske/viral-hook-launch">viral-hook-launch</a>,<br>
  a free agent skill that turns one website link into a launch video.
</p>

<p align="center">
  <a href="https://viralhooklaunch.lol"><b>viralhooklaunch.lol</b></a> ·
  <a href="https://viralhooklaunch.lol/submit">Submit a film</a> ·
  <a href="https://viralhooklaunch.lol/sponsor">Sponsor</a> ·
  <a href="https://x.com/AtharvaXDevs">@AtharvaXDevs</a>
</p>

<p align="center">
  <a href="https://viralhooklaunch.lol"><img src="docs/landing.jpg" alt="The viralhook wall: One URL. Seven seconds."></a>
</p>

## What it is

- **The wall.** Every film loops silently and links to its maker's original post on X. Filter by category, sort by views, search with Cmd/Ctrl+K, save films in your browser.
- **Submit.** Sign in with GitHub or Google, send the X post of your film and follow its status at `/submit`.
- **Admin.** `/admin` is the owner's inbox: every submission, who sent it, approve or reject. Only accounts with the admin role can open it.
- **Sponsor.** `/sponsor` lists three ranks, Legend, Elite and Pro, with what each includes and at what size.

## Pages built from the data

`npm run pages` (it runs before every build) writes the crawlable pages from `src/data/videos.json` and `scripts/content.mjs`:

- `/films` and `/films/<id>`: one page per film, with the post, the numbers and the prompt
- `/category/<name>`: the films in a category, a hand-written intro and what to check before making one
- `/guides` and `/tools`: guides written from the skill's rules, a data post rebuilt from the wall's numbers, and three small tools that run in the browser
- a markdown copy of every page at the same address with `.md` added, plus `sitemap.xml` and `llms.txt`

When a film joins `videos.json`, add its headline to `filmNotes` in `scripts/content.mjs`. The generated files are not committed.

## Sponsors

<p>
  <a href="https://gofunc.xyz"><img src="public/sponsors/gofunc.svg" alt="gofunc.xyz" height="56"></a>
  &nbsp;&nbsp;&nbsp;
  <a href="https://trymeadows.site"><img src="public/sponsors/meadows.png" alt="Meadows" height="56"></a>
</p>

[gofunc.xyz](https://gofunc.xyz) and [Meadows](https://trymeadows.site) are Legend sponsors. Sponsors lead the wall, the site and this README. [Take a slot](https://viralhooklaunch.lol/sponsor).

## Run

```bash
npm install
cp .dev.vars.example .dev.vars        # fill in the values
npx wrangler d1 migrations apply viralhook --local
npm run build && npx wrangler dev     # the whole site with sign-in, on 127.0.0.1:8787
npm run dev                           # the pages only, with /api proxied to wrangler dev
```

`npm run build` checks the data, type-checks the site and the Worker, and writes `dist/`. `npm run deploy` builds and publishes with wrangler.

## How it is built

| Part | Where | Notes |
| --- | --- | --- |
| Pages | `src/`, `*.html` | React, Vite, TypeScript, Tailwind. Static files in `dist/` |
| API | `worker/index.ts` | A Cloudflare Worker: `/api/stars`, `/api/auth/*`, `/api/me`, `/api/submissions`, `/api/admin/submissions` |
| Sign-in | [Better Auth](https://better-auth.com) | GitHub and Google. Sessions and users in D1 |
| Database | Cloudflare D1, `migrations/` | Users, sessions and submissions |

### Settings

Nothing is hardcoded. Plain settings live in `wrangler.jsonc` under `vars`; secrets are set with `npx wrangler secret put NAME` and are never committed (`.dev.vars` is git-ignored).

| Name | Kind | Meaning |
| --- | --- | --- |
| `BASE_URL` | var | The site's address. Sign-in callbacks return to `<BASE_URL>/api/auth/callback/<provider>` |
| `GITHUB_REPO` | var | The repo whose star count is shown |
| `BETTER_AUTH_SECRET` | secret | Signs sessions. `openssl rand -hex 32` |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | secret | A GitHub OAuth app |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | secret | A Google OAuth client. Optional |
| `ADMIN_EMAILS` | secret | Comma-separated emails that get the admin role |

A provider shows on the sign-in card only when its two keys are set.

## Add a film

1. Approve it in `/admin`.
2. Put the film in `public/videos/<id>.mp4` (under 25 MB) and a 16:9 still in `public/posters/<id>.jpg`.
3. Add an entry to `src/data/videos.json` and run `npm run build`. It names anything missing.

| Field | Meaning |
| --- | --- |
| `previewUrl` | Optional short clip that loops on the card. Start it after the flashing opening |
| `views`, `likes`, `bookmarks` | Read from the X post by hand. Use `null` when unknown |
| `posterUrl` | A clean frame with the logo, shown until the clip plays and under reduced motion |
| `categories` | The first one shows on the card |

```bash
ffmpeg -ss 2.4 -i film.mp4 -an -vf "fps=30,scale=800:-2" -crf 25 -pix_fmt yuv420p -movflags +faststart public/videos/<id>-preview.mp4
```

## Edit sponsors

`src/data/sponsors.json` holds the ranks and the sponsors.

```json
{ "tier": "gold", "name": "Acme", "url": "https://acme.com", "logoUrl": "/sponsors/acme.svg", "videoId": "acme" }
```

- `tier` is `diamond` (Legend), `gold` (Elite) or `silver` (Pro).
- `videoId` is optional. With it, the sponsor's film leads the wall with a Sponsor badge.
- Set each rank's `price` when you have one. Until then it shows "Price on request".

---

<p align="center">
  Films belong to their makers. Each card links to the original post.<br>
  Made by <a href="https://x.com/AtharvaXDevs">@AtharvaXDevs</a> ·
  <a href="https://viralhooklaunch.lol/terms">Terms</a> ·
  <a href="https://viralhooklaunch.lol/privacy">Privacy</a>
</p>
