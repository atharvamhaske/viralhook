import { readdirSync, readFileSync } from "node:fs";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const SITE = "https://viralhooklaunch.lol";
const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/** Writes the films into index.html as structured data and plain links, so crawlers see them without running the app. */
function filmsForCrawlers(): Plugin {
  return {
    name: "films-for-crawlers",
    transformIndexHtml(html) {
      if (!html.includes("<!--films-->")) return html;
      const films: Record<string, string>[] = JSON.parse(readFileSync("src/data/videos.json", "utf8"));
      const list = {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "7-second launch films made with viral-hook-launch",
        itemListElement: films.map((film, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "VideoObject",
            name: `${film.product} launch film`,
            description: `A 7-second launch film for ${film.product}, made with the viral-hook-launch agent skill by @${film.xHandle}.`,
            thumbnailUrl: SITE + film.posterUrl,
            contentUrl: SITE + film.videoUrl,
            uploadDate: `${film.date}T00:00:00Z`,
            duration: "PT7S",
            url: `${SITE}/films/${film.id}`,
          },
        })),
      };
      const links = films
        .map(
          (film) =>
            `<li><a href="/films/${film.id}">${escape(film.product)} launch film</a> by <a href="https://x.com/${film.xHandle}">@${film.xHandle}</a>, for <a href="${escape(film.productUrl)}">${escape(film.productUrl)}</a></li>`,
        )
        .join("");
      return html.replace(
        "<!--films-->",
        `<script type="application/ld+json">${JSON.stringify(list)}</script>
    <noscript>
      <h1>viralhook: one URL, seven seconds</h1>
      <p>A gallery of 7-second launch films made with viral-hook-launch, a free and open-source agent skill that turns one website link into a launch video. Install it with <code>npx skills add atharvamhaske/viral-hook-launch</code>.</p>
      <ul>${links}</ul>
      <p><a href="/films">Films by category</a> · <a href="/guides">Guides</a> · <a href="/tools">Free tools</a> · <a href="https://github.com/atharvamhaske/viral-hook-launch">The skill on GitHub</a> · <a href="/terms">Terms</a> · <a href="/privacy">Privacy</a></p>
    </noscript>`,
      );
    },
  };
}

/** The pages scripts/pages.mjs writes before each build. */
const built = ["films", "category", "guides", "tools"]
  .flatMap((dir) => [`${dir}.html`, ...readdirSync(dir).map((file) => `${dir}/${file}`)])
  .filter((file) => file.endsWith(".html") && file !== "category.html");

export default defineConfig({
  plugins: [react(), filmsForCrawlers()],
  server: { proxy: { "/api": "http://127.0.0.1:8787" } },
  build: {
    assetsDir: "static",
    rollupOptions: {
      input: ["index.html", "terms.html", "privacy.html", "submit.html", "sponsor.html", "admin.html", "pro.html", ...built],
    },
  },
});
