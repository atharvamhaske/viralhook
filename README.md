# viralhook

**[viralhooklaunch.lol](https://viralhooklaunch.lol)** is the wall of real 7-second launch films made with [viral-hook-launch](https://github.com/atharvamhaske/viral-hook-launch), a free agent skill that turns one website link into a launch video.

[![viralhook: One URL. Seven seconds.](public/og.png)](https://viralhooklaunch.lol)

- Every film loops on the wall and links to its maker's original post on X.
- Filter by category, sort by views, search with Cmd/Ctrl+K, and save films in your browser.
- Sponsors lead the wall and are shown by tier.
- Static site: React, Vite, TypeScript and Tailwind. No backend, no cookies, no analytics.

Films belong to their makers. To get yours on the wall, post it on X, tag [@AtharvaXDevs](https://x.com/AtharvaXDevs) and press Submit on the site.

## Run

```bash
npm install
npm run dev
```

`npm run build` checks the data, type-checks and writes `dist/`. `npm run deploy` builds and publishes to https://viralhooklaunch.lol with wrangler (see `wrangler.jsonc`).

## Add a video

1. Put the film in `public/videos/<id>.mp4` (under 25 MB, the Cloudflare Pages limit) and a 16:9 still in `public/posters/<id>.jpg`.
2. Add an entry to `src/data/videos.json`. Submissions from the site arrive as an X DM or email with the post, product, site and category.
3. Run `npm run build`. It names anything missing.

| Field | Meaning |
| --- | --- |
| `previewUrl` | Optional short clip that loops on the card. Start it after the flashing opening. Without it, the full film plays |
| `views`, `likes`, `bookmarks` | Read from the X post by hand. Use `null` when unknown |
| `posterUrl` | A clean frame with the logo, shown until the clip plays and under reduced motion |
| `categories` | The first one shows on the card |
| `hasSound` | Set to `true` to show the sound button. Only for sound you have the rights to |

A preview clip:

```bash
ffmpeg -ss 2.4 -i film.mp4 -an -vf "fps=30,scale=800:-2" -crf 25 -pix_fmt yuv420p -movflags +faststart public/videos/<id>-preview.mp4
```

## Sponsors

<a href="https://gofunc.xyz"><img src="public/sponsors/gofunc.svg" alt="gofunc" height="56"></a>
&nbsp;&nbsp;
<a href="https://trymeadows.site"><img src="public/sponsors/meadows.png" alt="Meadows" height="56"></a>

- [gofunc](https://gofunc.xyz) (Diamond): see your goroutines. A Go execution trace viewer in the browser.
- [Meadows](https://trymeadows.site) (Diamond): custom folder icons and folder pets for Mac.

Sponsors lead the wall, appear on the landing page and are listed here. To sponsor, open the site and press Sponsor, or DM [@AtharvaXDevs](https://x.com/AtharvaXDevs).

### Edit sponsors

Edit `src/data/sponsors.json`. Add a sponsor to `sponsors`:

```json
{ "tier": "gold", "name": "Acme", "tagline": "What it does", "url": "https://acme.com", "logoUrl": "/sponsors/acme.svg", "videoId": "acme" }
```

- `videoId` is optional. With it, the sponsor's film leads the wall with a Sponsor badge, in the order sponsors are listed.
- A `gold` sponsor without a film gets a card among the films instead.
- Every sponsor gets a badge in the Sponsors section, linked to their site.

Set each tier's `price` when you have one. Until then it shows "Ask for price".

Films belong to their makers. Each card links to the original post.
