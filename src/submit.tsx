import { ArrowUpRight, LogOut } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Arrow, Button, ButtonLink, focusRing } from "./components/Button";
import { GitHubMark, GoogleMark, mountPage } from "./components/Page";
import { Select } from "./components/Select";
import { Pill } from "./components/StatusPill";
import { gutter, textLink } from "./components/ui";
import { categories, site, sponsorship, videos } from "./data";
import { api, signIn, signOut, useMe, type Me, type Provider, type Submission } from "./lib/api";
import { cn, formatDate } from "./lib/utils";

const field = cn(
  "mt-1.5 h-11 w-full rounded-xl bg-paper px-3 text-[16px] font-normal text-ink shadow-outline transition-colors duration-150 placeholder:text-faint sm:text-[15px]",
  focusRing,
  "focus-visible:outline-offset-0",
);
const postPattern = "https://(www\\.)?(x|twitter)\\.com/\\w+/status/\\d+.*";
const empty = { post: "", product: "", url: "", category: categories[0] as string, note: "" };
const title = "text-[clamp(30px,3.4vw,42px)] font-semibold leading-[1.08] tracking-[-0.04em]";

/** The nudge towards a paid slot, shown beside both the sign-in and the form. */
function PriorityCard() {
  return (
    <div className="rounded-[18px] bg-ink p-5 text-paper shadow-device">
      <p className="text-[19px] font-semibold tracking-[-0.025em]">Want a priority slot?</p>
      <p className="mt-1.5 text-[15px] leading-[1.5] text-paper/65">
        Free films join the wall in the order they are reviewed. Sponsors skip the line and stay first.
      </p>
      <ButtonLink href="/sponsor" className="mt-4">
        See sponsor slots
        <Arrow />
      </ButtonLink>
    </div>
  );
}

function PosterWall() {
  const posters = [...videos, ...videos, ...videos].slice(0, 15);
  return (
    <div
      aria-hidden
      className="hidden h-[min(720px,calc(100dvh-110px))] overflow-hidden rounded-[24px] bg-tile p-3 shadow-track lg:block"
    >
      <div className="grid grid-cols-3 gap-3">
        {posters.map((video, i) => (
          <img
            key={i}
            src={video.posterUrl}
            alt=""
            className={cn("aspect-video w-full rounded-[12px] object-cover shadow-card", {
              "mt-10": i % 3 === 1 && i < 3,
            })}
          />
        ))}
      </div>
    </div>
  );
}

function SignIn({ me }: { me: Me }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { contact } = sponsorship;
  const start = (provider: Provider) => {
    setBusy(true);
    signIn(provider, "/submit").catch((e: Error) => {
      setError(e.message);
      setBusy(false);
    });
  };
  const devSignIn = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    api("/api/auth/sign-in/email", data)
      .catch(() => api("/api/auth/sign-up/email", { ...data, name: String(data.email).split("@")[0] }))
      .then(
        () => location.reload(),
        (err: Error) => setError(err.message),
      );
  };

  return (
    <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="mx-auto w-full max-w-[400px] py-6">
        <h1 className={title}>Sign in to submit your film</h1>
        <p className="mt-3 text-[16px] leading-[1.55] text-muted">
          One click with GitHub or Google. Send the X post of your film, then watch its status here until it is on the
          wall.
        </p>
        {me.ready ? (
          <div className="mt-6 grid gap-2.5 rounded-[18px] bg-tile p-2.5 shadow-track">
            {me.providers.includes("github") && (
              <Button
                variant="dark"
                size="xl"
                onClick={() => start("github")}
                disabled={busy}
                className="w-full gap-2.5"
              >
                <GitHubMark className="size-[18px]" />
                Continue with GitHub
              </Button>
            )}
            {me.providers.includes("google") && (
              <Button
                variant="secondary"
                size="xl"
                onClick={() => start("google")}
                disabled={busy}
                className="w-full gap-2.5"
              >
                <GoogleMark className="size-[18px]" />
                Continue with Google
              </Button>
            )}
          </div>
        ) : (
          <>
            <p className="mt-6 rounded-[14px] bg-tile px-4 py-3 text-[14px] leading-[1.5] text-ink/70 shadow-track">
              Sign-in opens shortly. Until then, send your post by DM and it is reviewed the same way.
            </p>
            <ButtonLink
              variant="dark"
              size="xl"
              href={`https://x.com/messages/compose?recipient_id=${contact.xUserId}&text=${encodeURIComponent("Film for the viralhook wall: ")}`}
              target="_blank"
              rel="noopener"
              className="mt-3 w-full"
            >
              Send it to @{contact.xHandle}
              <Arrow />
            </ButtonLink>
          </>
        )}
        {me.devLogin && (
          <form onSubmit={devSignIn} className="mt-4 grid gap-2 rounded-[14px] bg-tile p-3 text-[13px] shadow-track">
            Local test sign-in
            <input name="email" type="email" required placeholder="email" className={cn(field, "mt-0")} />
            <input
              name="password"
              type="password"
              required
              minLength={8}
              placeholder="password"
              className={cn(field, "mt-0")}
            />
            <Button type="submit" variant="secondary">
              Sign in
            </Button>
          </form>
        )}
        <p role="alert" className="mt-3 min-h-5 text-[14px] font-medium text-brand-deep">
          {error}
        </p>
        <p className="text-[13px] text-faint">
          By signing in you accept the{" "}
          <a href="/terms" className={cn(textLink, "font-medium text-ink/70")}>
            Terms
          </a>{" "}
          and{" "}
          <a href="/privacy" className={cn(textLink, "font-medium text-ink/70")}>
            Privacy policy
          </a>
          .
        </p>
        <div className="mt-8">
          <PriorityCard />
        </div>
      </div>
      <PosterWall />
    </div>
  );
}

function Dashboard({ user }: { user: NonNullable<Me["user"]> }) {
  const [form, setForm] = useState(empty);
  const [films, setFilms] = useState<Submission[]>();
  const [state, setState] = useState<{ busy?: boolean; error?: string; sent?: boolean }>({});
  const set = (key: keyof typeof empty) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));
  const load = useCallback(
    () =>
      api<{ submissions: Submission[] }>("/api/submissions").then(
        (r) => setFilms(r.submissions),
        () => setFilms([]),
      ),
    [],
  );
  useEffect(() => void load(), [load]);

  const send = (e: FormEvent) => {
    e.preventDefault();
    setState({ busy: true });
    api("/api/submissions", form).then(
      () => {
        setForm(empty);
        setState({ sent: true });
        load();
      },
      (err: Error) => setState({ error: err.message }),
    );
  };

  return (
    <div className="grid items-start gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
      <form onSubmit={send} className="w-full max-w-[560px]">
        <h1 className={title}>Get your film on the wall</h1>
        <p className="mt-3 text-[16px] leading-[1.55] text-muted">
          Post your film on X first, then send the post here. Films made with the skill only.
        </p>
        <div className="mt-7 grid gap-4 text-[14px] font-medium sm:grid-cols-2">
          <label className="sm:col-span-2">
            Link to your X post
            <input
              required
              type="url"
              pattern={postPattern}
              title="A link to one post, like https://x.com/you/status/123"
              placeholder="https://x.com/you/status/123"
              value={form.post}
              onChange={set("post")}
              className={field}
            />
          </label>
          <label className="sm:col-span-2">
            Website the film is for
            <input
              required
              type="url"
              placeholder="https://your-site.com"
              value={form.url}
              onChange={set("url")}
              className={field}
            />
          </label>
          <label>
            Product name
            <input
              required
              pattern=".*\S.*"
              title="Enter a name"
              maxLength={80}
              value={form.product}
              onChange={set("product")}
              className={field}
            />
          </label>
          <Select
            label="Category"
            options={categories}
            value={form.category as (typeof categories)[number]}
            onChange={(category) => setForm((f) => ({ ...f, category }))}
          />
          <label className="sm:col-span-2">
            Anything to add <span className="font-normal text-faint">(optional)</span>
            <input maxLength={500} value={form.note} onChange={set("note")} className={field} />
          </label>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button type="submit" size="xl" disabled={state.busy}>
            Submit film
            <Arrow />
          </Button>
          <p role="status" className={cn("text-[14px] font-medium", state.error ? "text-brand-deep" : "text-ink/70")}>
            {state.error ?? (state.sent ? "Sent. It is in review now." : "")}
          </p>
        </div>
        <p className="mt-5 text-[13px] leading-[1.5] text-faint">
          Yours stays yours, and it comes down whenever you ask.
        </p>
      </form>

      <aside className="grid gap-5">
        <div className="flex items-center gap-3 rounded-[16px] bg-tile p-2.5 pr-3 shadow-track">
          {user.image ? (
            <img src={user.image} alt="" className="size-9 rounded-full object-cover" />
          ) : (
            <span className="grid size-9 place-items-center rounded-full bg-paper text-[14px] font-semibold shadow-outline">
              {user.name.slice(0, 1).toUpperCase()}
            </span>
          )}
          <p className="min-w-0 grow truncate text-[15px] font-semibold">
            {user.name}
            {user.handle && <span className="ml-1.5 font-normal text-muted">@{user.handle}</span>}
          </p>
          {user.role === "admin" && (
            <ButtonLink href="/admin" variant="secondary" size="sm">
              Admin
            </ButtonLink>
          )}
          <Button variant="secondary" size="sm" onClick={signOut} aria-label="Sign out">
            <LogOut aria-hidden className="size-3.5" />
            <span className="hidden sm:inline">Sign out</span>
          </Button>
        </div>
        <section aria-labelledby="mine">
          <h2 id="mine" className="text-[19px] font-semibold tracking-[-0.025em]">
            Your films
          </h2>
          {films?.length === 0 && (
            <p className="mt-3 rounded-[16px] bg-tile px-4 py-6 text-center text-[15px] text-muted shadow-track">
              Nothing sent yet. Your films and their status show up here.
            </p>
          )}
          <ul className="mt-3 grid gap-2.5">
            {films?.map((film) => (
              <li key={film.id} className="flex items-center gap-3 rounded-[14px] bg-paper px-4 py-3 shadow-card">
                <div className="min-w-0 grow">
                  <p className="truncate text-[16px] font-semibold tracking-[-0.015em]">{film.product}</p>
                  <p className="text-[13px] text-muted">
                    {film.category} · sent {formatDate(new Date(film.createdAt).toISOString())}
                  </p>
                </div>
                <Pill status={film.status} />
                <a
                  href={film.post}
                  target="_blank"
                  rel="noopener"
                  aria-label={`Open the ${film.product} post on X`}
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-full text-muted transition-colors duration-150 hover:bg-tile hover:text-ink",
                    focusRing,
                  )}
                >
                  <ArrowUpRight aria-hidden className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </section>
        <PriorityCard />
        <p className="text-[13px] text-faint">
          A question about a film? DM{" "}
          <a href={site.x} target="_blank" rel="noopener" className={cn(textLink, "font-medium text-ink/70")}>
            @{site.xHandle}
          </a>
          .
        </p>
      </aside>
    </div>
  );
}

function SubmitPage() {
  const { me } = useMe();
  return (
    <main className={cn("mx-auto min-h-[70dvh] max-w-[1280px] pb-20 pt-8 sm:pt-12", gutter)}>
      {me && (me.user ? <Dashboard user={me.user} /> : <SignIn me={me} />)}
    </main>
  );
}

mountPage(<SubmitPage />);
