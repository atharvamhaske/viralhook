import { betterAuth } from "better-auth";

type Env = {
  ASSETS: Fetcher;
  DB: D1Database;
  /** The site's own address, where sign-in callbacks return to. */
  BASE_URL: string;
  /** owner/name of the repo whose stars are shown. */
  GITHUB_REPO: string;
  BETTER_AUTH_SECRET?: string;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  /** Comma-separated emails that get the admin role. */
  ADMIN_EMAILS?: string;
  /** "1" turns on email and password sign-in, for local testing only. */
  DEV_LOGIN?: string;
};

type Role = "user" | "admin";
type Status = "pending" | "approved" | "rejected";
type Member = { id: string; name: string; email: string; image: string | null; handle: string | null; role: Role };

const CATEGORIES = ["DevTools", "AI", "SaaS", "Apps", "Portfolio"];
const STATUSES: Status[] = ["pending", "approved", "rejected"];
const POST = /^https:\/\/(www\.)?(x|twitter)\.com\/\w+\/status\/\d+/;
const MAX_PENDING = 5;

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const fail = (status: number, error: string) => json({ error }, status);
/** The sign-in providers whose keys are set. */
const providers = (env: Env) => [
  ...(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET ? ["github"] : []),
  ...(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET ? ["google"] : []),
];
const signInReady = (env: Env) => Boolean(env.BETTER_AUTH_SECRET) && providers(env).length > 0;
const adminEmails = (env: Env) =>
  (env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

function createAuth(env: Env) {
  const dev = env.DEV_LOGIN === "1";
  return betterAuth({
    baseURL: env.BASE_URL,
    secret: env.BETTER_AUTH_SECRET,
    database: env.DB,
    emailAndPassword: { enabled: dev },
    socialProviders: {
      ...(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET
        ? {
            github: {
              clientId: env.GITHUB_CLIENT_ID,
              clientSecret: env.GITHUB_CLIENT_SECRET,
              mapProfileToUser: (profile) => ({ handle: profile.login }),
            },
          }
        : {}),
      ...(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
        ? { google: { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET } }
        : {}),
    },
    user: {
      additionalFields: {
        handle: { type: "string", required: false, input: false },
        role: { type: "string", required: false, defaultValue: "user", input: false },
      },
    },
  });
}

/** The signed-in person and their role. Admins are the emails in ADMIN_EMAILS, or anyone given the role in the database. */
async function currentMember(request: Request, env: Env): Promise<Member | null> {
  const session = await createAuth(env).api.getSession({ headers: request.headers });
  if (!session) return null;
  const { id, name, email, image, handle, role, emailVerified } = session.user;
  const listed = (emailVerified || env.DEV_LOGIN === "1") && adminEmails(env).includes(email.toLowerCase());
  return {
    id,
    name,
    email,
    image: image ?? null,
    handle: handle ?? null,
    role: listed || role === "admin" ? "admin" : "user",
  };
}

/**
 * Built files carry a hash in their name, so a file that exists may be kept for a year.
 * A miss must never be kept: one cached 404 from the middle of a deploy leaves that browser with a blank page.
 */
async function hashed(request: Request, env: Env) {
  const found = await env.ASSETS.fetch(request);
  const res = new Response(found.body, found);
  const isFile = (found.ok || found.status === 304) && !found.headers.get("Content-Type")?.includes("text/html");
  res.headers.set("Cache-Control", isFile ? "public, max-age=31536000, immutable" : "no-store");
  return isFile || found.status !== 200 ? res : new Response("Not found", { status: 404, headers: res.headers });
}

async function stars(request: Request, env: Env, ctx: ExecutionContext) {
  const cache = caches.default;
  const origin = new URL(request.url).origin;
  const key = new Request(origin + "/api/stars");
  const lastKey = new Request(origin + "/api/stars/last");
  const hit = await cache.match(key);
  if (hit) return hit;
  // GitHub turns away shared Cloudflare addresses quickly, so ask as this site's OAuth app when its keys are set.
  const headers: Record<string, string> = { "User-Agent": "viralhook", Accept: "application/vnd.github+json" };
  if (env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET)
    headers.Authorization = "Basic " + btoa(env.GITHUB_CLIENT_ID + ":" + env.GITHUB_CLIENT_SECRET);
  const res = await fetch("https://api.github.com/repos/" + env.GITHUB_REPO, { headers });
  if (!res.ok) return (await cache.match(lastKey)) ?? fail(502, "GitHub answered " + res.status);
  const { stargazers_count } = await res.json<{ stargazers_count: number }>();
  const reply = (maxAge: number) =>
    Response.json({ stars: stargazers_count }, { headers: { "Cache-Control": "public, max-age=" + maxAge } });
  ctx.waitUntil(Promise.all([cache.put(key, reply(300)), cache.put(lastKey, reply(2592000))]));
  return reply(300);
}

const clean = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const isUrl = (value: string) => {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};
const body = (request: Request) => request.json<Record<string, unknown>>().catch(() => null);

async function mySubmissions(request: Request, env: Env, member: Member) {
  if (request.method === "GET") {
    const { results } = await env.DB.prepare(
      "SELECT id, post, url, product, category, status, createdAt FROM submission WHERE userId = ? ORDER BY createdAt DESC",
    )
      .bind(member.id)
      .all();
    return json({ submissions: results });
  }
  if (request.method !== "POST") return fail(405, "Method not allowed");

  const sent = await body(request);
  if (!sent) return fail(400, "Send JSON");
  const film = {
    post: clean(sent.post, 300).split("?")[0],
    url: clean(sent.url, 300),
    product: clean(sent.product, 80),
    category: clean(sent.category, 20),
    note: clean(sent.note, 500),
  };
  if (!POST.test(film.post)) return fail(400, "That is not a link to one post on X");
  if (!isUrl(film.url)) return fail(400, "Enter the website the film is for");
  if (!film.product) return fail(400, "Enter the product name");
  if (!CATEGORIES.includes(film.category)) return fail(400, "Pick a category");

  const row = await env.DB.prepare("SELECT COUNT(*) AS waiting FROM submission WHERE userId = ? AND status = 'pending'")
    .bind(member.id)
    .first<{ waiting: number }>();
  if ((row?.waiting ?? 0) >= MAX_PENDING) return fail(429, `You already have ${MAX_PENDING} films waiting for review`);

  try {
    await env.DB.prepare(
      "INSERT INTO submission (userId, post, url, product, category, note, status, createdAt) VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)",
    )
      .bind(member.id, film.post, film.url, film.product, film.category, film.note, Date.now())
      .run();
  } catch (error) {
    if (String(error).includes("UNIQUE")) return fail(409, "That post was already submitted");
    throw error;
  }
  return json({ ok: true }, 201);
}

async function adminSubmissions(request: Request, env: Env, id: string | undefined) {
  if (request.method === "GET" && !id) {
    const [list, people] = await env.DB.batch([
      env.DB.prepare(
        "SELECT s.*, u.name AS userName, u.email AS userEmail, u.handle AS userHandle, u.image AS userImage FROM submission s JOIN user u ON u.id = s.userId ORDER BY s.createdAt DESC LIMIT 500",
      ),
      env.DB.prepare("SELECT COUNT(*) AS total FROM user"),
    ]);
    return json({ submissions: list.results, members: (people.results[0] as { total: number }).total });
  }
  if (request.method === "POST" && id) {
    const sent = await body(request);
    const status = sent?.status as Status;
    if (!STATUSES.includes(status)) return fail(400, "Unknown status");
    await env.DB.prepare("UPDATE submission SET status = ? WHERE id = ?").bind(status, id).run();
    return json({ ok: true });
  }
  return fail(405, "Method not allowed");
}

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const url = new URL(request.url);
    const site = new URL(env.BASE_URL);
    if (url.hostname === "www." + site.hostname) return Response.redirect(site.origin + url.pathname + url.search, 301);
    if (url.pathname.startsWith("/static/")) return hashed(request, env);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    if (url.pathname === "/api/stars") return stars(request, env, ctx);

    if (!signInReady(env)) {
      return url.pathname === "/api/me"
        ? json({ ready: false, providers: [], user: null })
        : fail(503, "Sign-in is not set up yet");
    }
    if (url.pathname.startsWith("/api/auth/")) return createAuth(env).handler(request);

    const origin = request.headers.get("Origin");
    if (request.method !== "GET" && origin && origin !== site.origin) {
      return fail(403, "Wrong origin");
    }

    const member = await currentMember(request, env);
    if (url.pathname === "/api/me") {
      return json({
        ready: true,
        providers: providers(env),
        devLogin: env.DEV_LOGIN === "1",
        user: member && { name: member.name, handle: member.handle, image: member.image, role: member.role },
      });
    }
    if (!member) return fail(401, "Sign in first");
    if (url.pathname === "/api/submissions") return mySubmissions(request, env, member);

    const admin = url.pathname.match(/^\/api\/admin\/submissions(?:\/(\d+))?$/);
    if (!admin) return fail(404, "Not found");
    if (member.role !== "admin") return fail(403, "Admins only");
    return adminSubmissions(request, env, admin[1]);
  },
} satisfies ExportedHandler<Env>;
