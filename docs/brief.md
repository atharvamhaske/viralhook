# viralhook: build brief

A prompt for rebuilding or extending this site. It describes what exists on `main`.

## What it is

A full-width, minimal showcase of real 7-second launch films made with the open-source agent skill [viral-hook-launch](https://github.com/atharvamhaske/viral-hook-launch). It has two jobs: get GitHub stars for the skill, and sell sponsor slots.

## Hard rules

- Only real films, posted on X by their makers. No sample films, no Cue film.
- No invented stats, prices, quotes, sponsors or testimonials. Counts are read from the X post and dated.
- Static site, no backend. Films live in `src/data/videos.json`, sponsors in `src/data/sponsors.json`.
- The films open with rapid flashing. Card clips start at 2.4s, the player can skip the opening, and reduced motion turns previews and the intro off.
- Tailwind utilities only, `cn()` for classes, `cva` for buttons. No gradients, glows or emoji. No underline on hover, no separator lines in the navbar.

## Look

- Full width with a 16 to 24px gutter. White canvas `#FFFFFF`, tile `#F4F4F5`, ink `#1C1C1E`.
- Brand orange `#F4590B` (hover `#FF6A1A`, deep `#C2410C`) with white text on primary buttons, the wordmark's "o", focus rings, the Sponsor badge, saved state and the player progress.
- Open Runde 400/500/600 for text, Geist Mono for commands.
- Surfaces are built from layered shadows, as on shwn.design: a half-pixel outer edge, a white inner highlight on top, a darker inner edge below, and a short drop shadow. Buttons press in (the shadow inverts and the button scales to 0.97). Tracks such as the filter bar are recessed, with a raised white thumb that slides.
- Corners: 10px buttons, 12px tracks, 16px films, 24px cards, 28px panels.
- Motion: 150 to 200ms, `cubic-bezier(0.23, 1, 0.32, 1)` for entering and pressing, `cubic-bezier(0.77, 0, 0.175, 1)` for things that travel. Only transform, opacity and colour animate.

## Page, top to bottom

1. **Navbar** (56px, sticky): wordmark, Submit, Sponsor, search with Cmd/Ctrl+K, a white GitHub button with the live star count, and an orange Install skill button that copies the command.
2. **Wall**: a recessed filter track (All, categories, Saved) and a sort track (Latest, Most viewed). The headline "One URL. Seven seconds." is the first grid tile, with Copy install command, Star and Submit a video. Then the films, three across on desktop.
3. **Film card**: the film loops silently while on screen, each card starting about 140ms after the one before; the poster is a clean logo frame. Category chip bottom left, views chip bottom right. On hover the card gets a soft tile behind it, and Copy prompt and Save appear top right. Below: creator avatar, product name linking to the product, handle, and a round button to the X post. Sponsor films lead the wall with an orange Sponsor badge.
4. **Sponsors**: one raised badge per sponsor (logo, name, tier, one line), linked to their site with a followed link. Under it, three tier buttons (Diamond, Gold, Silver) that open the sponsor sheet with reach numbers, perks and contact.
5. **Make yours**: a two-column block. Left: the headline "Your link in. Your launch film out.", one paragraph, Star on GitHub (with count) and Get a sponsor slot. Right: a recessed panel holding two raised step cards, each with a number, a title, a Copy button and the command in a recessed mono well.
6. **Footer**: wordmark, one line, Copy install command and the star button; link columns for Wall, Skill and Sponsors; a credit line; and the wordmark set very large and cropped at the bottom edge.

## Intro

On the first visit of a session the film posters land one on another in the middle of the screen, then each flies to its place on the wall while the rest of the page fades in (after lowkey.so). About two seconds. Any key, click, scroll or touch skips it. It does not run with reduced motion or when a film link is opened.

## Film sheet

Opened from a card or `?film=<id>`. Player with play, loop, step by frame, skip-flashing setting and progress; product link, X post link, Copy prompt, Save, and a row to switch films.

## Check before shipping

`npm run build` (data check, typecheck, build). No horizontal scroll at 390, 1440 and 1920px. Keyboard reaches every control with a visible focus ring.

## Update, 27 Dec 2026

- **Pages.** The wall (`/`), `/submit`, `/sponsor`, `/admin`, `/terms`, `/privacy`. All share one floating, raised navbar: logo, Films, Submit, Sponsor, then search (wall only), the live star button and Install skill.
- **Logo.** The V of viralhook as one ribbon folded once: a short orange arm in front, a deeper orange arm rising behind it. Sharp corners only. Files and the story are in `logo/viralhook/`.
- **Submit.** Sign in with GitHub or Google (Better Auth on the Worker, users and sessions in D1). The form takes the X post, the website, the product name, a category and a note. Each person sees their films with a status: In review, Approved, Not added. A dark card offers a sponsor slot as the priority route.
- **Admin.** `/admin` shows every submission with who sent it, counts by status, and Approve, Reject and Back to review. The API refuses anyone without the admin role, which comes from the `ADMIN_EMAILS` secret or the `role` column.
- **Sponsor page.** Headline and stats (views on X, live stars, followers) beside a card of the launch post; three ranks, Legend, Elite and Pro, each listing the same four placements with exact sizes; the sponsor plates (logo and wordmark only, in the sponsor's own typeface); questions; a custom-package strip. Every button opens a ready-written DM.
- **Cards.** The film has a 12px radius inside an 18px hover tile. The title is the product's domain.
- **Settings.** Everything environment-specific is a Worker var or secret; see the README.
