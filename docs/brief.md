# viralhook: build brief

A tightened version of the original prompt. Paste it into an agent to rebuild or extend the site.

## Goal

One static page that shows real launch films made with `viral-hook-launch`, and gets visitors to do one of two things: copy the install command, or submit their own film. A visitor should see real films in the first screen.

## Rules

- Follow `emil-design-eng` for motion and `atharva-design` for look and code. Where they overlap, Emil decides motion.
- Vite, React, TypeScript, Tailwind 3. Utilities only, `cn()`, `cva` for anything with variants, tokens in `tailwind.config.ts`.
- No backend. Films live in `src/data/videos.json`, sponsors in `src/data/sponsors.json`.
- Only real films. Every entry links to its exact X post, and its numbers are read from that post. Unknown numbers are `null` and stay hidden.
- No invented stats, prices, quotes or testimonials.

## Look

- Canvas `#FAFAFA`, cards `#FFFFFF`, ink `#232323`, muted `#666666`, lines `#E5E5E5`, one accent `#EA580C`.
- Host Grotesk for headings, Inter for text, Geist Mono for commands, badges and the wordmark.
- A 1160px frame drawn by two hairlines. No gradients, glows, emoji or card shadows. Only buttons are raised.

## What to take from each reference

| Site | Take | Leave |
| --- | --- | --- |
| cuedesign.space | Compact centred hero, gallery straight after it, framed cards that rise in | Announcement bar, mascots, pill filters |
| prettydmg.com | One marked word in the headline, small count beside the section title, inset media | Dark theme, hand-drawn accents |
| designeer.xyz | Quiet catalogue tone, creator and save button under each item | Sidebar |
| motionvideo.xyz | Large player with prompt, facts and similar films in a side rail | Yellow buttons, plan upsell |
| whatships.com | Date, duration, creator and source link on every card | Long titles |
| directors.gallery | Focused viewing with a clear next action | Starfield hero |
| lowkey.so | Two plain sort buttons, partner card inside the grid | Email capture |

## Interactions

| Trigger | Result | Motion |
| --- | --- | --- |
| Page load | Hero lines, then cards, rise 8px and fade in | 500ms ease-out, 50 to 60ms apart |
| Hover a film (mouse only) | A muted clip plays from after the flashing opening, and an expand icon appears | 150ms fade |
| Leave a film | Clip stops and resets to its poster | 150ms fade |
| Click a film | Detail view opens and plays. The URL becomes `?film=<id>` | 200ms in from 0.97, 150ms out |
| Press any button | It scales to 0.97 and its shadow flattens | 150ms ease-out |
| Copy | Icon and label swap to a tick and "Copied" without changing width | 150ms fade with 2px blur |
| Change filter | Underline slides to the new tab. Cards switch at once | 200ms ease-out |
| Cmd or Ctrl K | Search takes focus | None |
| Save | Bookmark fills and is kept in `localStorage` | Colour only |

With reduced motion there is no movement, no hover playback and no autoplay, and the flashing opening is skipped.

## Detail view

Player with play, seek, loop, full screen and a switch that skips the flashing opening. A sound button appears only when a film has sound. Beside it: prompt with copy button, views, likes, bookmarks, date, category and two more films. Space plays, arrow keys seek, Escape closes.

## Done when

- It works at 390px and 1440px with no sideways scroll.
- Every control works by keyboard and has a visible focus ring.
- Search with no match and an empty Saved tab both explain what to do next.
- `npm run build` passes, including the data check.
