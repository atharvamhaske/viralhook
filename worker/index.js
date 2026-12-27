const REPO = "atharvamhaske/viral-hook-launch";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/stars") return env.ASSETS.fetch(request);

    const cache = caches.default;
    const key = new Request(url.origin + "/api/stars");
    const hit = await cache.match(key);
    if (hit) return hit;

    const res = await fetch("https://api.github.com/repos/" + REPO, {
      headers: { "User-Agent": "viralhook", Accept: "application/vnd.github+json" },
    });
    if (!res.ok) return Response.json({ error: "GitHub answered " + res.status }, { status: 502 });
    const { stargazers_count: stars } = await res.json();
    const fresh = Response.json({ stars }, { headers: { "Cache-Control": "public, max-age=300" } });
    ctx.waitUntil(cache.put(key, fresh.clone()));
    return fresh;
  },
};
