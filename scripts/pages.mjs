// Builds the crawlable pages from the film data and scripts/content.mjs: one page per film, category, guide and tool,
// a markdown copy of each, the sitemap and llms.txt. Runs before every build; its output is not committed.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { categories, filmNotes, guides, tools } from "./content.mjs";

const SITE = "https://viralhooklaunch.lol";
const REPO = "https://github.com/atharvamhaske/viral-hook-launch";
const INSTALL = "npx skills add atharvamhaske/viral-hook-launch";
const films = JSON.parse(readFileSync("src/data/videos.json", "utf8"));
const sponsors = JSON.parse(readFileSync("src/data/sponsors.json", "utf8"));
const today = new Date().toISOString().slice(0, 10);

const esc = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const num = (n) => (n ?? 0).toLocaleString("en-US");
const day = (iso) => new Intl.DateTimeFormat("en", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
const domain = (url) => {
  const { hostname, pathname } = new URL(url);
  const host = hostname.replace(/^www\./, "");
  return host === "github.com" ? (pathname.split("/").filter(Boolean).pop() ?? host) : host;
};
const slugOf = (name) => categories.find((c) => c.name === name)?.slug;
const inCategory = (c) => films.filter((f) => f.categories.includes(c.name));

const cls = {
  h1: "text-[clamp(32px,5vw,50px)] font-semibold leading-[1.05] tracking-[-0.045em]",
  lead: "mt-4 text-[18px] leading-[1.55] text-muted",
  h2: "mt-12 text-[24px] font-semibold leading-tight tracking-[-0.03em]",
  h3: "text-[17px] font-semibold tracking-[-0.02em]",
  p: "mt-3 text-[16px] leading-[1.65] text-muted",
  a: "rounded-sm font-medium text-ink transition-colors duration-150 hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
  code: "rounded-md bg-tile px-1.5 py-0.5 font-mono text-[0.88em] text-ink",
  pre: "mt-3 overflow-x-auto rounded-xl bg-tile px-4 py-3.5 font-mono text-[14px] leading-[1.5] text-ink shadow-track",
  crumb: "flex flex-wrap items-center gap-1.5 text-[14px] text-faint",
  chip: "inline-flex h-8 items-center rounded-full bg-paper px-3 text-[14px] font-medium text-ink shadow-outline transition-[transform,background-color] duration-150 ease-out hover:-translate-y-px hover:bg-paper-hover active:translate-y-0 active:scale-[0.97] motion-reduce:transition-none motion-reduce:hover:translate-y-0",
  card: "group block rounded-[18px] bg-tile p-1.5 shadow-track transition-transform duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.99] motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
  button: "inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-[13px] bg-brand px-4 text-[15px] font-semibold text-white shadow-solid transition-[transform,background-color,box-shadow] duration-150 ease-out hover:-translate-y-px hover:bg-brand-hover active:translate-y-0 active:scale-[0.97] active:shadow-solid-pressed motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
  quiet: "inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-[13px] bg-paper px-4 text-[15px] font-semibold text-ink shadow-outline transition-[transform,background-color,box-shadow] duration-150 ease-out hover:-translate-y-px hover:bg-paper-hover active:translate-y-0 active:scale-[0.97] active:shadow-outline-pressed motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
};

/** Inline marks to HTML: [text](url) and `code`. */
const inline = (text) =>
  esc(text)
    .replace(/`([^`]+)`/g, `<code class="${cls.code}">$1</code>`)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) =>
      `<a href="${href}" class="${cls.a}"${href.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${label}</a>`,
    );
/** The same marks for the markdown copy: site links become full addresses. */
const mdInline = (text) => text.replace(/\]\(\//g, `](${SITE}/`);

const list = (items, ordered) =>
  ordered
    ? `<ol class="mt-4 grid gap-3">${items.map((item, i) => `<li class="flex gap-3 text-[16px] leading-[1.6] text-muted"><span class="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-tile text-[13px] font-semibold tabular-nums text-ink">${i + 1}</span><span>${inline(item)}</span></li>`).join("")}</ol>`
    : `<ul class="mt-4 grid gap-2.5">${items.map((item) => `<li class="flex gap-3 text-[16px] leading-[1.6] text-muted"><span aria-hidden="true" class="mt-[0.62em] size-1.5 shrink-0 rounded-full bg-brand"></span><span>${inline(item)}</span></li>`).join("")}</ul>`;
const mdList = (items, ordered) => items.map((item, i) => `${ordered ? `${i + 1}.` : "-"} ${mdInline(item)}`).join("\n");

const table = ({ head, rows }) =>
  `<div class="mt-4 overflow-x-auto rounded-[16px] bg-tile p-1.5 shadow-track"><table class="w-full border-separate border-spacing-0 overflow-hidden rounded-[11px] bg-paper text-left text-[15px]">${head.some(Boolean) ? `<thead><tr>${head.map((h) => `<th scope="col" class="whitespace-nowrap px-3.5 py-2.5 text-[13px] font-semibold text-faint">${esc(h)}</th>`).join("")}</tr></thead>` : ""}<tbody>${rows.map((row, r) => `<tr class="${r % 2 ? "" : "bg-tile/60"}">${row.map((cell, i) => `<td class="px-3.5 py-2.5 align-top ${i ? "text-muted" : "whitespace-nowrap font-semibold text-ink"} tabular-nums">${inline(String(cell))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const mdTable = ({ head, rows }) =>
  [`| ${head.join(" | ")} |`, `| ${head.map(() => "---").join(" | ")} |`, ...rows.map((row) => `| ${row.map((c) => mdInline(String(c))).join(" | ")} |`)].join("\n");

const headlines = () => films.filter((f) => filmNotes[f.id]?.headline).map((f) => `"${filmNotes[f.id].headline}" from the [${f.product} film](/films/${f.id})`);

/** Renders content blocks twice: as HTML for the page and as markdown for its copy. */
function blocks(items) {
  const html = [];
  const md = [];
  for (const b of items) {
    if (b.p) html.push(`<p class="${cls.p}">${inline(b.p)}</p>`), md.push(mdInline(b.p));
    if (b.ul) html.push(list(b.ul)), md.push(mdList(b.ul));
    if (b.ol) html.push(list(b.ol, true)), md.push(mdList(b.ol, true));
    if (b.code) html.push(`<pre class="${cls.pre}"><code>${esc(b.code)}</code></pre>`), md.push("```\n" + b.code + "\n```");
    if (b.table) html.push(table(b.table)), md.push(mdTable(b.table));
    if (b.headlines) html.push(list(headlines())), md.push(mdList(headlines()));
  }
  return { html: html.join(""), md: md.join("\n\n") };
}
function sections(items) {
  const html = [];
  const md = [];
  for (const s of items) {
    const body = blocks(s.blocks);
    html.push(`<section><h2 class="${cls.h2}">${esc(s.h)}</h2>${body.html}</section>`);
    md.push(`## ${s.h}\n\n${body.md}`);
  }
  return { html: html.join(""), md: md.join("\n\n") };
}

const crumbs = (trail) =>
  `<nav aria-label="Breadcrumb" class="${cls.crumb}">${trail.map(([label, href], i) => (href ? `<a href="${href}" class="${cls.a} font-normal text-faint">${esc(label)}</a><span aria-hidden="true">/</span>` : `<span class="text-muted">${esc(label)}</span>`)).join("")}</nav>`;
const crumbData = (trail, path) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: trail.map(([name, href], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + (href ?? path) })),
});

const filmCard = (f) =>
  `<a href="/films/${f.id}" class="${cls.card}"><img src="${f.posterUrl}" alt="${esc(f.product)} launch film" width="1280" height="720" loading="lazy" decoding="async" class="aspect-video w-full rounded-[12px] object-cover" /><span class="flex items-center justify-between gap-3 px-2 pb-1.5 pt-2.5"><span class="min-w-0"><span class="block truncate text-[15px] font-semibold tracking-[-0.01em]">${esc(domain(f.productUrl))}</span><span class="block truncate text-[13px] text-faint">@${esc(f.xHandle)}</span></span><span class="shrink-0 text-[13px] tabular-nums text-faint">${num(f.views)} views</span></span></a>`;
const filmGrid = (items) => `<div class="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">${items.map(filmCard).join("")}</div>`;
const filmLines = (items) => items.map((f) => `- [${f.product}](${SITE}/films/${f.id}): ${domain(f.productUrl)}, by @${f.xHandle}, ${num(f.views)} views on X`).join("\n");
const categoryChips = () => `<div class="mt-5 flex flex-wrap gap-2">${categories.map((c) => `<a href="/category/${c.slug}" class="${cls.chip}">${c.name}<span class="ml-1.5 tabular-nums text-faint">${inCategory(c).length}</span></a>`).join("")}</div>`;

const makeYours = () => ({
  html: `<section><h2 class="${cls.h2}">Make one for your product</h2><p class="${cls.p}">Install the free skill, then give your agent your link.</p><pre class="${cls.pre}"><code>${INSTALL}</code></pre><pre class="${cls.pre}"><code>make a viral hook launch video for https://your-site.com</code></pre><div class="mt-5 flex flex-wrap gap-2.5"><a href="/guides/make-a-launch-video-from-a-url" class="${cls.button}">Read the steps</a><a href="${REPO}" target="_blank" rel="noopener" class="${cls.quiet}">The skill on GitHub</a></div><p class="${cls.p}">${inline("Want the full 30 to 45 second film with a soundtrack? [Get Pro](/pro).")}</p></section>`,
  md: `## Make one for your product\n\nInstall the free skill, then give your agent your link.\n\n\`\`\`\n${INSTALL}\n\`\`\`\n\n\`\`\`\nmake a viral hook launch video for https://your-site.com\n\`\`\`\n\n[Read the steps](${SITE}/guides/make-a-launch-video-from-a-url) · [The skill on GitHub](${REPO})\n\nWant the full 30 to 45 second film with a soundtrack? [Get Pro](${SITE}/pro).`,
});

const out = [];
/** One page: the HTML file Vite builds, and its markdown copy in public/. */
function page({ path, title, description, wide, body, md, data = [], image = "/og.png", type = "website" }) {
  const url = SITE + path;
  const head = [
    `<meta charset="UTF-8" />`,
    `<meta name="viewport" content="width=device-width, initial-scale=1.0" />`,
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta name="theme-color" content="#FFFFFF" />`,
    `<link rel="canonical" href="${url}" />`,
    `<link rel="alternate" type="text/markdown" href="${path}.md" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:site_name" content="viralhook" />`,
    `<meta property="og:image" content="${SITE}${image}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:site" content="@AtharvaXDevs" />`,
    `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />`,
    `<link rel="apple-touch-icon" href="/apple-touch-icon.png" />`,
    ...data.map((d) => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, "\\u003c")}</script>`),
  ].join("\n    ");
  const html = `<!doctype html>
<html lang="en">
  <head>
    ${head}
  </head>
  <body>
    <div id="nav" class="min-h-[60px]"></div>
    <main class="mx-auto ${wide ? "max-w-[1120px]" : "max-w-[760px]"} px-4 pb-24 pt-8 sm:px-6 sm:pt-12">${body}</main>
    <div id="foot"></div>
    <script type="module" src="/src/content.tsx"></script>
  </body>
</html>
`;
  const file = path.slice(1) + ".html";
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  writeMd(path, md);
  out.push({ path, title, description });
}
function writeMd(path, md) {
  const file = `public${path}.md`;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, md.trim() + "\n");
}

for (const dir of ["films", "category", "guides", "tools", "public/films", "public/category", "public/guides", "public/tools"]) rmSync(dir, { recursive: true, force: true });

// ---- Films ----
{
  const trail = [["Home", "/"], ["Films"]];
  const total = films.reduce((sum, f) => sum + (f.views ?? 0), 0);
  const lead = `Every 7-second launch film on the wall: ${films.length} films, ${num(total)} views on X. Each was made by an agent from one website link, and each has its own page with the post, the numbers and the prompt.`;
  const make = makeYours();
  page({
    path: "/films",
    title: `${films.length} launch films made from one URL each | viralhook`,
    description: `Browse ${films.length} real 7-second launch films by category. Each has the X post, view count and the prompt that made it. Free to copy.`,
    wide: true,
    body: `${crumbs(trail)}<h1 class="mt-4 ${cls.h1}">Launch films</h1><p class="max-w-[640px] ${cls.lead}">${esc(lead)}</p>${categoryChips()}${filmGrid(films)}<div class="max-w-[760px]">${make.html}</div>`,
    md: `# Launch films\n\n${lead}\n\n## By category\n\n${categories.map((c) => `- [${c.name}](${SITE}/category/${c.slug}): ${inCategory(c).length} films`).join("\n")}\n\n## All films\n\n${filmLines(films)}\n\n${make.md}`,
    data: [crumbData(trail, "/films")],
  });
}

for (const f of films) {
  const note = filmNotes[f.id] ?? {};
  const site = domain(f.productUrl);
  const cats = f.categories.filter(slugOf);
  const trail = [["Home", "/"], ["Films", "/films"], [f.product]];
  const path = `/films/${f.id}`;
  const lead = `A 7-second launch film for ${site}, made from one link with the viral-hook-launch skill and posted on X by @${f.xHandle} on ${day(f.date)}.`;
  const facts = [
    ["Product", `[${site}](${f.productUrl})`],
    ["Made by", `[${f.creatorName}, @${f.xHandle}](https://x.com/${f.xHandle})`],
    ["Posted", `[${day(f.date)}, on X](${f.xPostUrl})`],
    ["Category", cats.map((c) => `[${c}](/category/${slugOf(c)})`).join(", ")],
    ["Views on X", num(f.views)],
    ["Likes", num(f.likes)],
    ["Bookmarks", num(f.bookmarks)],
    ["Format", "1920 x 1080, 7 seconds"],
  ];
  const says = note.headline
    ? `The film's one line is "${note.headline}" It shows three times while the scenes change behind the logo.${note.about ? ` ${note.about}` : ""}`
    : note.about;
  const related = films.filter((o) => o.id !== f.id && o.categories.some((c) => cats.includes(c))).slice(0, 3);
  const badgeCode = `<a href="${SITE}${path}"><img src="${SITE}/badge.svg" alt="Featured on viralhook" width="200" height="44" /></a>`;
  const make = makeYours();
  page({
    path,
    title: `${f.product} launch film: 7 seconds, made from one URL | viralhook`,
    description: `Watch the ${f.product} launch film${note.headline ? ` ("${note.headline}")` : ""}: ${num(f.views)} views on X. See the post, the numbers and the prompt, then make your own.`,
    image: f.posterUrl,
    type: "video.other",
    body: `${crumbs(trail)}<h1 class="mt-4 ${cls.h1}">${esc(f.product)} launch film</h1><p class="${cls.lead}">${esc(lead)}</p>
<div class="mt-7 rounded-[18px] bg-tile p-1.5 shadow-track"><video controls playsinline preload="none" poster="${f.posterUrl}" width="1920" height="1080" class="aspect-video w-full rounded-[12px] bg-stage"><source src="${f.videoUrl}" type="video/mp4" /></video></div>
<p class="mt-2.5 text-[13px] text-faint">The first second flashes between light and dark.</p>
<div class="mt-5 flex flex-wrap gap-2.5"><a href="${f.xPostUrl}" target="_blank" rel="noopener" class="${cls.button}">Open the post on X</a><a href="${esc(f.productUrl)}" target="_blank" rel="noopener" class="${cls.quiet}">Visit ${esc(site)}</a></div>
${says ? `<section><h2 class="${cls.h2}">What the film says</h2><p class="${cls.p}">${esc(says)}</p></section>` : ""}
<section><h2 class="${cls.h2}">The numbers</h2>${table({ head: ["", ""], rows: facts })}<p class="mt-2.5 text-[13px] text-faint">Counts are read from X by hand and go out of date.</p></section>
<section><h2 class="${cls.h2}">The prompt</h2><p class="${cls.p}">This is all the agent was given.</p><pre class="${cls.pre}"><code>${esc(f.prompt)}</code></pre></section>
${make.html}
<section><h2 class="${cls.h2}">Is this your film?</h2><p class="${cls.p}">Add the badge to your site or README. It links back to this page.</p><p class="mt-4"><img src="/badge.svg" alt="Featured on viralhook" width="200" height="44" /></p><pre class="${cls.pre}"><code>${esc(badgeCode)}</code></pre></section>
${related.length ? `<section><h2 class="${cls.h2}">More films like this</h2><div class="mt-5 grid gap-3 sm:grid-cols-2">${related.map(filmCard).join("")}</div></section>` : ""}`,
    md: `# ${f.product} launch film\n\n${lead}\n\n- Video: ${SITE}${f.videoUrl}\n- Post on X: ${f.xPostUrl}\n\nThe first second flashes between light and dark.\n\n${says ? `## What the film says\n\n${says}\n\n` : ""}## The numbers\n\n${facts.map(([k, v]) => `- ${k}: ${mdInline(v)}`).join("\n")}\n\nCounts are read from X by hand and go out of date.\n\n## The prompt\n\n\`\`\`\n${f.prompt}\n\`\`\`\n\n${make.md}\n\n## Badge\n\n\`\`\`html\n${badgeCode}\n\`\`\`${related.length ? `\n\n## More films like this\n\n${filmLines(related)}` : ""}`,
    data: [
      {
        "@context": "https://schema.org",
        "@type": "VideoObject",
        name: `${f.product} launch film`,
        description: lead,
        thumbnailUrl: SITE + f.posterUrl,
        contentUrl: SITE + f.videoUrl,
        uploadDate: `${f.date}T00:00:00Z`,
        duration: "PT7S",
        url: SITE + path,
        creator: { "@type": "Person", name: f.creatorName, url: `https://x.com/${f.xHandle}` },
        interactionStatistic: { "@type": "InteractionCounter", interactionType: { "@type": "WatchAction" }, userInteractionCount: f.views ?? 0 },
      },
      crumbData(trail, path),
    ],
  });
}

// ---- Categories ----
for (const c of categories) {
  const items = inCategory(c);
  const trail = [["Home", "/"], ["Films", "/films"], [c.name]];
  const path = `/category/${c.slug}`;
  const make = makeYours();
  const checkTitle = `What to check before making ${/^[AEIOU]/.test(c.name) ? "an" : "a"} ${c.name} film`;
  page({
    path,
    title: `${c.title}: ${items.length} real ${items.length === 1 ? "example" : "examples"} | viralhook`,
    description: c.description,
    wide: true,
    body: `${crumbs(trail)}<h1 class="mt-4 ${cls.h1}">${esc(c.title)}</h1><div class="max-w-[720px]">${c.intro.map((p, i) => `<p class="${i ? cls.p : cls.lead}">${inline(p)}</p>`).join("")}</div>${filmGrid(items)}<div class="max-w-[760px]"><section><h2 class="${cls.h2}">${esc(checkTitle)}</h2>${list(c.checks, true)}<p class="${cls.p}">${inline("The full list is in the [checklist](/guides/check-a-launch-film-before-posting).")}</p></section>${make.html}<section><h2 class="${cls.h2}">Other categories</h2>${categoryChips()}</section></div>`,
    md: `# ${c.title}\n\n${c.intro.join("\n\n")}\n\n## Films\n\n${filmLines(items)}\n\n## ${checkTitle}\n\n${mdList(c.checks, true)}\n\n${make.md}`,
    data: [
      crumbData(trail, path),
      { "@context": "https://schema.org", "@type": "ItemList", name: c.title, itemListElement: items.map((f, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/films/${f.id}`, name: `${f.product} launch film` })) },
    ],
  });
}

// ---- Guides ----
const byViews = [...films].sort((a, b) => (b.views ?? 0) - (a.views ?? 0));
const numbers = (() => {
  const total = films.reduce((sum, f) => sum + (f.views ?? 0), 0);
  const top = byViews.slice(0, 2);
  const share = Math.round((100 * top.reduce((sum, f) => sum + (f.views ?? 0), 0)) / total);
  const sorted = byViews.map((f) => f.views ?? 0);
  const median = Math.round(sorted.length % 2 ? sorted[(sorted.length - 1) / 2] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2);
  const saved = films.filter((f) => (f.bookmarks ?? 0) > (f.likes ?? 0));
  const makers = new Set(films.map((f) => f.xHandle)).size;
  const perCat = categories.map((c) => [c.name, inCategory(c).length, num(inCategory(c).reduce((sum, f) => sum + (f.views ?? 0), 0))]);
  return {
    slug: "launch-film-numbers",
    title: `What ${films.length} launch films did on X, counted by hand`,
    metaTitle: `Launch video stats: what ${films.length} films did on X (views, likes, bookmarks)`,
    description: `Views, likes and bookmarks for all ${films.length} films on the wall, read from X by hand. ${num(total)} views in total; two films hold ${share}% of them.`,
    lead: `These are the numbers for every film on the wall: ${films.length} films from ${makers} accounts, ${num(total)} views in total. The counts were read from each post on X by hand, so they are a snapshot and they go out of date.`,
    sections: [
      {
        h: "Every film, by views",
        blocks: [
          {
            table: {
              head: ["Film", "Category", "Views", "Likes", "Bookmarks"],
              rows: byViews.map((f) => [`[${f.product}](/films/${f.id})`, f.categories.filter(slugOf).join(", "), num(f.views), num(f.likes), num(f.bookmarks)]),
            },
          },
        ],
      },
      {
        h: "What the numbers show",
        blocks: [
          {
            ul: [
              `Two films hold ${share}% of all views: ${top.map((f) => `${f.product} (${num(f.views)})`).join(" and ")}.`,
              `The middle film has ${num(median)} views. Half the films are below that.`,
              saved.length
                ? `${saved.length === 1 ? "One film was" : `${saved.length} films were`} bookmarked more often than liked: ${saved.map((f) => `${f.product} (${num(f.bookmarks)} bookmarks, ${num(f.likes)} likes)`).join(", ")}.`
                : "No film was bookmarked more often than it was liked.",
            ],
          },
        ],
      },
      { h: "By category", blocks: [{ table: { head: ["Category", "Films", "Views"], rows: perCat } }, { p: "A film can sit in more than one category, so the rows add up to more than the total." }] },
      {
        h: "What this does not show",
        blocks: [
          {
            ul: [
              `${films.length} films is a small sample. One popular post moves every average.`,
              "Views depend on the account that posted as much as on the film. Follower counts are not in this table.",
              "Nothing here says a film caused the views. These are the posts that carried one.",
            ],
          },
          { p: "The table is rebuilt from the wall's data on every deploy. Want your film in it? [Make one](/guides/make-a-launch-video-from-a-url) and [send the post](/submit)." },
        ],
      },
    ],
  };
})();
const allGuides = [...guides, numbers];

for (const g of allGuides) {
  const trail = [["Home", "/"], ["Guides", "/guides"], [g.title]];
  const path = `/guides/${g.slug}`;
  const body = sections(g.sections);
  const others = allGuides.filter((o) => o.slug !== g.slug);
  page({
    path,
    title: `${g.metaTitle} | viralhook`,
    description: g.description,
    type: "article",
    body: `${crumbs(trail)}<article><h1 class="mt-4 ${cls.h1}">${esc(g.title)}</h1><p class="${cls.lead}">${inline(g.lead)}</p>${body.html}</article><section><h2 class="${cls.h2}">More guides</h2>${list(others.map((o) => `[${o.title}](/guides/${o.slug})`))}</section>`,
    md: `# ${g.title}\n\n${mdInline(g.lead)}\n\n${body.md}`,
    data: [
      { "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.description, url: SITE + path, dateModified: today, author: { "@type": "Person", name: "Atharva", url: "https://x.com/AtharvaXDevs" }, publisher: { "@type": "Organization", name: "viralhook", url: SITE } },
      crumbData(trail, path),
    ],
  });
}
{
  const trail = [["Home", "/"], ["Guides"]];
  const lead = "Short, practical guides to making a 7-second launch film from your website and posting it. Everything here comes from the skill's own rules and the wall's own data.";
  const row = (href, title, text) => `<a href="${href}" class="${cls.card} px-5 py-4"><span class="block ${cls.h3}">${esc(title)}</span><span class="mt-1 block text-[15px] leading-[1.5] text-muted">${esc(text)}</span></a>`;
  page({
    path: "/guides",
    title: "Launch video guides: make, write, check and post | viralhook",
    description: `${allGuides.length} short guides to making a 7-second launch video from one URL: the steps, the words, the checklist, posting, and real numbers.`,
    body: `${crumbs(trail)}<h1 class="mt-4 ${cls.h1}">Guides</h1><p class="${cls.lead}">${esc(lead)}</p><div class="mt-7 grid gap-3">${allGuides.map((g) => row(`/guides/${g.slug}`, g.title, g.description)).join("")}</div>`,
    md: `# Guides\n\n${lead}\n\n${allGuides.map((g) => `- [${g.title}](${SITE}/guides/${g.slug}): ${g.description}`).join("\n")}`,
    data: [crumbData(trail, "/guides")],
  });
}

// ---- Tools ----
for (const t of tools) {
  const trail = [["Home", "/"], ["Tools", "/tools"], [t.name]];
  const path = `/tools/${t.slug}`;
  const others = tools.filter((o) => o.slug !== t.slug);
  page({
    path,
    title: `${t.metaTitle} | viralhook`,
    description: t.description,
    body: `${crumbs(trail)}<h1 class="mt-4 ${cls.h1}">${esc(t.title)}</h1><p class="${cls.lead}">${inline(t.lead)}</p><div id="tool" data-tool="${t.slug}" class="mt-7 min-h-[220px] rounded-[18px] bg-tile p-1.5 shadow-track"><noscript><p class="px-4 py-6 text-[15px] text-muted">This tool needs JavaScript to run.</p></noscript></div>${t.notes.map((n) => `<section><h2 class="${cls.h2}">${esc(n.h)}</h2>${list(n.ul)}</section>`).join("")}<section><h2 class="${cls.h2}">More free tools</h2>${list(others.map((o) => `[${o.name}](/tools/${o.slug})`))}</section>`,
    md: `# ${t.title}\n\n${mdInline(t.lead)}\n\nThe tool runs in the browser at ${SITE}${path}.\n\n${t.notes.map((n) => `## ${n.h}\n\n${mdList(n.ul)}`).join("\n\n")}`,
    data: [
      { "@context": "https://schema.org", "@type": "WebApplication", name: t.title, description: t.description, url: SITE + path, applicationCategory: "UtilitiesApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
      crumbData(trail, path),
    ],
  });
}
{
  const trail = [["Home", "/"], ["Tools"]];
  const lead = "Small free tools for launch day. They run in your browser, need no account and send nothing anywhere.";
  page({
    path: "/tools",
    title: `${tools.length} free launch tools: UTM builder, X post counter, link preview | viralhook`,
    description: `${tools.length} free tools for launch day: tag your link, count and split X posts, preview your link card, plan the hour and check your video. No sign-up.`,
    body: `${crumbs(trail)}<h1 class="mt-4 ${cls.h1}">Free tools</h1><p class="${cls.lead}">${esc(lead)}</p><div class="mt-7 grid gap-3">${tools.map((t) => `<a href="/tools/${t.slug}" class="${cls.card} px-5 py-4"><span class="block ${cls.h3}">${esc(t.name)}</span><span class="mt-1 block text-[15px] leading-[1.5] text-muted">${esc(t.description)}</span></a>`).join("")}</div>`,
    md: `# Free tools\n\n${lead}\n\n${tools.map((t) => `- [${t.name}](${SITE}/tools/${t.slug}): ${t.description}`).join("\n")}`,
    data: [crumbData(trail, "/tools")],
  });
}

// ---- Markdown copies of the pages React renders ----
const total = films.reduce((sum, f) => sum + (f.views ?? 0), 0);
writeMd(
  "/index",
  `# viralhook: one URL, seven seconds\n\nA wall of real 7-second launch films, each made by an agent from one website link with viral-hook-launch, a free and open-source skill. ${films.length} films, ${num(total)} views on X.\n\n## Make yours\n\n\`\`\`\n${INSTALL}\n\`\`\`\n\n\`\`\`\nmake a viral hook launch video for https://your-site.com\n\`\`\`\n\n## Films\n\n${filmLines(films)}\n\n## Sponsors\n\n${sponsors.sponsors.map((s) => `- [${s.name}${s.nameSuffix ?? ""}](${s.url})`).join("\n")}\n\n## More\n\n- [Films by category](${SITE}/films)\n- [Guides](${SITE}/guides)\n- [Free tools](${SITE}/tools)\n- [Submit a film](${SITE}/submit)\n- [Sponsor](${SITE}/sponsor)`,
);
writeMd(
  "/sponsor",
  `# Sponsor viralhook\n\nSponsors lead the wall, the site and the GitHub README, and are always marked as sponsors. To claim a slot, send a DM to [@${sponsors.contact.xHandle}](https://x.com/${sponsors.contact.xHandle}) on X.\n\n## Ranks\n\n${sponsors.tiers.map((t, i) => `### Rank ${i + 1}: ${t.name}\n\n- Price: ${t.price ?? "on request"}\n${t.gets.map((g) => `- ${g.where}: ${g.what ?? "not included"}`).join("\n")}`).join("\n\n")}\n\n## Current sponsors\n\n${sponsors.sponsors.map((s) => `- [${s.name}${s.nameSuffix ?? ""}](${s.url})`).join("\n")}`,
);
writeMd(
  "/submit",
  `# Submit your launch film\n\nMade a 7-second film with viral-hook-launch and posted it on X? Sign in with GitHub at ${SITE}/submit and send the post. It is free.\n\nThe form asks for the X post, your product's address, the product name and one category (${categories.map((c) => c.name).join(", ")}). You can have up to five films in review at once. Each shows a status: In review, Approved or Not added.\n\nThe steps are in [the guide](${SITE}/guides/post-your-launch-film-and-get-on-the-wall).`,
);

writeMd(
  "/pro",
  `# viralhook Pro\n\nThe free skill, viral-hook-launch, makes a 7-second hook. Pro is the paid skill for the full launch film: 30 to 45 seconds, the real product on screen and a soundtrack written in code. It is one payment through Dodo Payments, bought at ${SITE}/pro after signing in with GitHub.\n\n## What is in the skill\n\n- A storyboard on a beat grid: hook, proof, reveal, features, value facts, outro, cut on beats at 120 BPM.\n- The product's own fonts, colours, logo, screenshots and real CLI output. Nothing invented.\n- A soundtrack synthesised by a script, so there is nothing to license, set to about -14 LUFS.\n- Two or three directions rendered as stills to pick from before the build.\n- A 4K master at 60 fps.\n- A script that checks codec, size, frame rate, length and loudness.\n\n## What you get\n\nOne zip with the launch-video skill: its instructions, three Remotion templates and three scripts. It needs a coding agent that can use skills, Node, ffmpeg and Remotion. It follows the emil-design-eng skill for motion, which is separate and not included.`,
);

// ---- Sitemap and llms.txt ----
const fixed = [
  ["/", "1.0"],
  ["/films", "0.9"],
  ["/guides", "0.8"],
  ["/tools", "0.7"],
  ["/sponsor", "0.8"],
  ["/pro", "0.8"],
  ["/submit", "0.6"],
  ["/terms", "0.2"],
  ["/privacy", "0.2"],
];
const weight = (path) => (path.startsWith("/films/") ? "0.8" : path.startsWith("/guides/") ? "0.7" : path.startsWith("/category/") ? "0.7" : "0.6");
const urls = [...fixed, ...out.filter((p) => !fixed.some(([f]) => f === p.path)).map((p) => [p.path, weight(p.path)])];
writeFileSync(
  "public/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([path, priority]) => `  <url><loc>${SITE}${path}</loc><lastmod>${today}</lastmod><priority>${priority}</priority></url>`).join("\n")}\n</urlset>\n`,
);

const link = (path, label, text) => `- [${label}](${SITE}${path}.md)${text ? `: ${text}` : ""}`;
writeFileSync(
  "public/llms.txt",
  `# viralhook

> A gallery of real 7-second launch films made with viral-hook-launch, a free and open-source agent skill that turns one website link into a launch video.

The skill reads a site's name, logo, brand colour, fonts, headline and screenshots, then renders a 1920x1080, 60 fps, 7-second film. The logo stays in the centre while about thirty scenes cut around it, fast at first and then slower, until the name lands. The opening contains rapid flashing.

Every page on this site has a markdown copy at the same address with \`.md\` added. The links below go to those copies.

## Use the skill

- Install: \`${INSTALL}\`
- Prompt: \`make a viral hook launch video for https://your-site.com\`
- [Source and README](${REPO}): how it works, requirements, MIT licence

## Guides

${allGuides.map((g) => link(`/guides/${g.slug}`, g.title, g.description)).join("\n")}

## Films

${link("/films", "All films", `${films.length} films with maker, category and view count`)}
${films.map((f) => link(`/films/${f.id}`, `${f.product} launch film`, `${domain(f.productUrl)}, by @${f.xHandle}`)).join("\n")}

## Categories

${categories.map((c) => link(`/category/${c.slug}`, c.title, `${inCategory(c).length} films and what to check before making one`)).join("\n")}

## Free tools

${tools.map((t) => link(`/tools/${t.slug}`, t.name, t.description)).join("\n")}

## This site

${link("/index", "The wall", "every film, with its maker, category, view count and a link to the original post on X")}
${link("/sponsor", "Sponsor", "the three sponsor ranks and what each includes")}
${link("/pro", "Pro", "the paid skill for full 30 to 45 second launch films")}
${link("/submit", "Submit a film", "sign in with GitHub and send the X post of a film made with the skill")}
- [Terms of service](${SITE}/terms)
- [Privacy policy](${SITE}/privacy)

## People

- Made by [@AtharvaXDevs](https://x.com/AtharvaXDevs)
- Sponsors: ${sponsors.sponsors.map((s) => `[${s.name}${s.nameSuffix ?? ""}](${s.url})`).join(", ")}
- Films belong to their makers. To submit one, post it on X, then sign in on the Submit page and send the post.
`,
);

const missing = films.filter((f) => !filmNotes[f.id]).map((f) => f.id);
if (missing.length) console.warn(`No film notes in scripts/content.mjs for: ${missing.join(", ")}`);
console.log(`${out.length} pages written`);
