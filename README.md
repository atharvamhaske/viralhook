# viralhook

Gallery and landing page for [viral-hook-launch](https://github.com/atharvamhaske/viral-hook-launch), an agent skill that turns one website link into a 7-second launch video.

## Run

```bash
npm install
npm run dev
```

`npm run build` checks the data, type-checks and writes `dist/`. On Cloudflare Pages, use that as the build command and `dist` as the output folder.

## Add a video

1. Put the film in `public/videos/<id>.mp4` (under 25 MB, the Cloudflare Pages limit) and a 16:9 still in `public/posters/<id>.jpg`.
2. Add an entry to `src/data/videos.json`. "Submit your video" on the site writes one for you.
3. Run `npm run build`. It names anything missing.

| Field | Meaning |
| --- | --- |
| `previewUrl` | Optional short clip for hover. Start it after the flashing opening. Without it, the full film plays |
| `views`, `likes`, `bookmarks` | Read from the X post by hand. Use `null` when unknown |
| `categories` | The first one shows on the card |
| `hasSound` | Set to `true` to show the sound button. Only for sound you have the rights to |

A preview clip:

```bash
ffmpeg -ss 2.4 -i film.mp4 -an -vf "fps=30,scale=800:-2" -crf 25 -pix_fmt yuv420p -movflags +faststart public/videos/<id>-preview.mp4
```

## Sponsors

Edit `src/data/sponsors.json`. Set `topSponsor` or `gridPartner` to `{ "name", "tagline", "url", "logoUrl", "cta" }`. While they are `null`, the page shows the open slot. A slot's `price` shows as "Ask for price" until you set it.

Films belong to their makers. Each card links to the original post.
