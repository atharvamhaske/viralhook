import { betterAuth } from "better-auth";

type Env = {
  ASSETS: Fetcher;
  DB: D1Database;
  /** The private bucket with one zip per paid skill, named <skill id>.zip. */
  SKILLS: R2Bucket;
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
  /** Dodo Payments. Pro is on sale only when the key, the webhook secret and the product are all set. */
  DODO_API_KEY?: string;
  DODO_WEBHOOK_SECRET?: string;
  /** The one-time product that Pro sells. Its name and price are read from Dodo, never written here. */
  DODO_PRODUCT_ID?: string;
  /** "test" sends payments to Dodo's test mode. Anything else is live. */
  DODO_ENV?: string;
  /** Early pricing: the first PRO_EARLY_SLOTS buyers pay PRO_EARLY_PRICE, everyone after pays PRO_FULL_PRICE (in cents). */
  PRO_EARLY_SLOTS?: string;
  PRO_EARLY_PRICE?: string;
  PRO_FULL_PRICE?: string;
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

/**
 * Static assets answer a byte-range request with the whole file, which stops browsers from seeking in a film
 * and stops iPhones from playing it at all. This cuts the requested slice out of the file.
 */
async function film(request: Request, env: Env) {
  const range = request.headers.get("Range")?.match(/^bytes=(\d*)-(\d*)$/);
  if (!range || (!range[1] && !range[2])) {
    const whole = await env.ASSETS.fetch(request);
    const res = new Response(whole.body, whole);
    if (whole.status === 200) res.headers.set("Accept-Ranges", "bytes");
    return res;
  }
  const headers = new Headers(request.headers);
  for (const name of ["Range", "If-Range", "If-None-Match", "If-Modified-Since"]) headers.delete(name);
  const whole = await env.ASSETS.fetch(new Request(request.url, { method: request.method, headers }));
  if (whole.status !== 200 || !whole.headers.get("Content-Type")?.startsWith("video/")) return whole;
  const bytes = await whole.arrayBuffer();
  const size = bytes.byteLength;
  const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
  const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  const out = new Headers(whole.headers);
  out.set("Accept-Ranges", "bytes");
  if (start >= size || start > end) {
    out.set("Content-Range", `bytes */${size}`);
    return new Response(null, { status: 416, headers: out });
  }
  out.set("Content-Range", `bytes ${start}-${end}/${size}`);
  out.set("Content-Length", String(end - start + 1));
  return new Response(request.method === "HEAD" ? null : bytes.slice(start, end + 1), { status: 206, headers: out });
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

// ---- Pro: one payment through Dodo Payments unlocks the downloads of the paid skills ----

const payReady = (env: Env) => Boolean(env.DODO_API_KEY && env.DODO_WEBHOOK_SECRET && env.DODO_PRODUCT_ID);
const dodo = (env: Env, path: string, init?: RequestInit) =>
  fetch(`https://${env.DODO_ENV === "test" ? "test" : "live"}.dodopayments.com${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${env.DODO_API_KEY}`, "Content-Type": "application/json" },
  });

type Product = { name: string; amount: number | null; currency: string | null };
type Early = { slots: number; left: number; price: number; then: number };

/** The early offer and how many of its slots are left. A slot is taken by each paid purchase. */
async function earlyOffer(env: Env): Promise<Early | null> {
  const [slots, price, then] = [env.PRO_EARLY_SLOTS, env.PRO_EARLY_PRICE, env.PRO_FULL_PRICE].map(Number);
  if (!(slots > 0 && price > 0 && then > price)) return null;
  const row = await env.DB.prepare("SELECT COUNT(*) AS taken FROM purchase WHERE status = 'paid'").first<{
    taken: number;
  }>();
  return { slots, price, then, left: Math.max(0, slots - (row?.taken ?? 0)) };
}

/**
 * The product as Dodo has it, kept for ten minutes. With an early offer set, Dodo's price is moved to the price
 * that applies right now, so the price shown here and the price charged at checkout are always the same one.
 */
async function proProduct(request: Request, env: Env, ctx: ExecutionContext, fresh = false) {
  const key = new Request(`${new URL(request.url).origin}/api/pro/product/${env.DODO_PRODUCT_ID}`);
  const early = await earlyOffer(env);
  const want = early ? (early.left > 0 ? early.price : early.then) : null;
  const hit = fresh ? undefined : await caches.default.match(key);
  let product = hit ? await hit.json<Product>() : null;
  if (!product || (want && product.amount !== want)) {
    const res = await dodo(env, `/products/${env.DODO_PRODUCT_ID}`);
    if (!res.ok) return { product: null, early };
    const sent = await res.json<{ name?: string; price?: { price?: number; currency?: string } }>();
    if (want && sent.price && sent.price.price !== want) {
      const moved = await dodo(env, `/products/${env.DODO_PRODUCT_ID}`, {
        method: "PATCH",
        body: JSON.stringify({ price: { ...sent.price, price: want } }),
      });
      if (moved.ok) sent.price.price = want;
    }
    product = { name: sent.name ?? "Pro", amount: sent.price?.price ?? null, currency: sent.price?.currency ?? null };
    ctx.waitUntil(
      caches.default.put(key, Response.json(product, { headers: { "Cache-Control": "public, max-age=600" } })),
    );
  }
  return { product, early: early && product.amount === (early.left > 0 ? early.price : early.then) ? early : null };
}

/** A purchase counts when it is paid and belongs to this person, by account or by the email they paid with. */
async function ownsPro(env: Env, member: Member) {
  const row = await env.DB.prepare(
    "SELECT id FROM purchase WHERE status = 'paid' AND (userId = ? OR (userId IS NULL AND email = ?)) LIMIT 1",
  )
    .bind(member.id, member.email.toLowerCase())
    .first();
  return Boolean(row);
}

/** Logs a visit to Pro, with the tag its link carried, or an opened checkout. Nothing about the visitor is logged. */
function countPro(event: "view" | "checkout", url?: URL) {
  const tag = (name: string) => {
    const value = url?.searchParams.get(name) ?? "";
    return /^[a-z0-9_-]{1,40}$/.test(value) ? value : null;
  };
  console.log({ pro: event, source: tag("utm_source"), campaign: tag("utm_campaign") });
}

async function pro(request: Request, env: Env, ctx: ExecutionContext, member: Member | null, path: string) {
  if (path === "/api/pro") {
    const shop = payReady(env) ? await proProduct(request, env, ctx) : { product: null, early: null };
    return json({ ready: payReady(env), ...shop, owned: member ? await ownsPro(env, member) : false });
  }
  if (!member) return fail(401, "Sign in first");

  if (path === "/api/pro/checkout" && request.method === "POST") {
    if (!payReady(env)) return fail(503, "Pro is not on sale yet");
    if (await ownsPro(env, member)) return fail(409, "You already have Pro");
    await proProduct(request, env, ctx, true);
    const res = await dodo(env, "/checkouts", {
      method: "POST",
      body: JSON.stringify({
        product_cart: [{ product_id: env.DODO_PRODUCT_ID, quantity: 1 }],
        customer: { email: member.email, name: member.name },
        metadata: { user_id: member.id },
        return_url: `${env.BASE_URL}/pro?paid=1`,
      }),
    });
    const session = await res.json<{ checkout_url?: string }>().catch(() => null);
    if (!res.ok || !session?.checkout_url) return fail(502, "The checkout could not be opened. Try again.");
    countPro("checkout");
    return json({ url: session.checkout_url });
  }

  if (path === "/api/pro/download" && request.method === "GET") {
    if (!(await ownsPro(env, member))) return fail(403, "Pro only");
    const skill = new URL(request.url).searchParams.get("skill") ?? "";
    if (!/^[a-z0-9-]{1,60}$/.test(skill)) return fail(400, "Unknown skill");
    const file = await env.SKILLS.get(`${skill}.zip`);
    if (!file) return fail(404, "Unknown skill");
    return new Response(file.body, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${skill}.zip"`,
        "Cache-Control": "private, no-store",
      },
    });
  }
  return fail(404, "Not found");
}

const fromBase64 = (text: string) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0));

/** Checks a Standard Webhooks signature: HMAC-SHA256 over "id.timestamp.body", sent no more than five minutes ago. */
async function signedByDodo(request: Request, raw: string, secret: string) {
  const id = request.headers.get("webhook-id");
  const timestamp = request.headers.get("webhook-timestamp");
  const sent = request.headers.get("webhook-signature");
  if (!id || !timestamp || !sent) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
  try {
    const key = await crypto.subtle.importKey(
      "raw",
      fromBase64(secret.replace(/^whsec_/, "")),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"],
    );
    const signed = new TextEncoder().encode(`${id}.${timestamp}.${raw}`);
    for (const part of sent.split(" ")) {
      const [version, signature] = part.split(",");
      if (version === "v1" && signature && (await crypto.subtle.verify("HMAC", key, fromBase64(signature), signed)))
        return true;
    }
  } catch {
    return false;
  }
  return false;
}

type DodoEvent = {
  type?: string;
  data?: {
    payment_id?: string;
    total_amount?: number;
    currency?: string;
    metadata?: Record<string, string>;
    customer?: { email?: string };
    product_cart?: { product_id?: string }[] | null;
  };
};

/** Dodo tells the site about each payment here. A paid event records the purchase once; a refund takes Pro away. */
async function dodoWebhook(request: Request, env: Env) {
  if (request.method !== "POST") return fail(405, "Method not allowed");
  if (!payReady(env)) return fail(503, "Payments are not set up");
  const raw = await request.text();
  if (!(await signedByDodo(request, raw, env.DODO_WEBHOOK_SECRET!))) return fail(401, "Bad signature");

  const event = JSON.parse(raw) as DodoEvent;
  const paid = event.data;
  if (!paid?.payment_id) return json({ ok: true });

  if (event.type === "payment.succeeded") {
    const cart = paid.product_cart ?? [];
    if (cart.length && !cart.some((item) => item.product_id === env.DODO_PRODUCT_ID)) return json({ ok: true });
    const email = (paid.customer?.email ?? "").toLowerCase();
    const user =
      (paid.metadata?.user_id &&
        (await env.DB.prepare("SELECT id FROM user WHERE id = ?")
          .bind(paid.metadata.user_id)
          .first<{ id: string }>())) ||
      (email &&
        (await env.DB.prepare("SELECT id FROM user WHERE lower(email) = ?").bind(email).first<{ id: string }>())) ||
      null;
    await env.DB.prepare(
      "INSERT OR IGNORE INTO purchase (id, userId, email, product, amount, currency, status, createdAt) VALUES (?, ?, ?, ?, ?, ?, 'paid', ?)",
    )
      .bind(
        paid.payment_id,
        user?.id ?? null,
        email,
        env.DODO_PRODUCT_ID,
        paid.total_amount ?? null,
        paid.currency ?? null,
        Date.now(),
      )
      .run();
  }
  if (event.type === "refund.succeeded") {
    await env.DB.prepare("UPDATE purchase SET status = 'refunded' WHERE id = ?").bind(paid.payment_id).run();
  }
  return json({ ok: true });
}

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const url = new URL(request.url);
    const site = new URL(env.BASE_URL);
    if (url.hostname === "www." + site.hostname) return Response.redirect(site.origin + url.pathname + url.search, 301);
    if (url.pathname.startsWith("/static/")) return hashed(request, env);
    if (url.pathname.endsWith(".mp4")) return film(request, env);
    if (url.pathname === "/pro") countPro("view", url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    if (url.pathname === "/api/stars") return stars(request, env, ctx);
    if (url.pathname === "/api/webhooks/dodo") return dodoWebhook(request, env);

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
    if (url.pathname.startsWith("/api/pro")) return pro(request, env, ctx, member, url.pathname);
    if (!member) return fail(401, "Sign in first");
    if (url.pathname === "/api/submissions") return mySubmissions(request, env, member);

    const admin = url.pathname.match(/^\/api\/admin\/submissions(?:\/(\d+))?$/);
    if (!admin) return fail(404, "Not found");
    if (member.role !== "admin") return fail(403, "Admins only");
    return adminSubmissions(request, env, admin[1]);
  },
} satisfies ExportedHandler<Env>;
