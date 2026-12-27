import { ArrowUpRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, ButtonLink } from "./components/Button";
import { mountPage } from "./components/Page";
import { Segmented } from "./components/Segmented";
import { Pill, useGlide } from "./components/StatusPill";
import { ExternalLink, gutter } from "./components/ui";
import { api, useMe, type Status, type Submission } from "./lib/api";
import { cn, formatDate } from "./lib/utils";

const filters = ["All", "In review", "Approved", "Not added"] as const;
const byFilter: Record<(typeof filters)[number], Status | null> = {
  All: null,
  "In review": "pending",
  Approved: "approved",
  "Not added": "rejected",
};
const actions: Record<Status, string> = { approved: "Approve", rejected: "Reject", pending: "Back to review" };

const rise = "animate-rise motion-reduce:animate-none";
/** Fades in on arrival. With `delay-200` it is a placeholder that a fast answer never shows. */
const appear = "transition-opacity duration-200 ease-out starting:opacity-0";
const rowLink = "group/link inline-flex items-center gap-0.5 font-medium text-ink/80";
const linkArrow =
  "size-3.5 shrink-0 transition-transform duration-150 ease-out group-hover/link:-translate-y-px group-hover/link:translate-x-px motion-reduce:transition-none";

/** A number that ticks: a new value slides in from below when it grew and from above when it shrank. */
function Count({ value }: { value?: number }) {
  const last = useRef(value);
  const grew = value === undefined || last.current === undefined || value >= last.current;
  useEffect(() => {
    last.current = value;
  });
  return (
    <span
      key={value}
      className={cn(
        "inline-block transition-[opacity,transform] duration-200 ease-out starting:opacity-0 motion-reduce:transition-opacity",
        grew ? "starting:translate-y-1.5" : "starting:-translate-y-1.5",
        "motion-reduce:starting:translate-y-0",
      )}
    >
      {value ?? "\u00a0"}
    </span>
  );
}

function Inbox() {
  const [data, setData] = useState<{ submissions: Submission[]; members: number }>();
  const [filter, setFilter] = useState<(typeof filters)[number]>("In review");
  const [error, setError] = useState("");
  const load = useCallback(
    () =>
      api<{ submissions: Submission[]; members: number }>("/api/admin/submissions").then(setData, (e: Error) =>
        setError(e.message),
      ),
    [],
  );
  useEffect(() => void load(), [load]);
  const list = useGlide<HTMLUListElement>(filter);
  const intro = useRef(true);
  useEffect(() => {
    if (data) intro.current = false;
  }, [data]);

  const mark = (id: number, status: Status, row: HTMLElement | null) => {
    const apply = () => {
      setError("");
      setData((d) => d && { ...d, submissions: d.submissions.map((s) => (s.id === id ? { ...s, status } : s)) });
      api(`/api/admin/submissions/${id}`, { status }).then(load, (e: Error) => {
        setError(e.message);
        load();
      });
    };
    if (!row || !byFilter[filter] || byFilter[filter] === status) return apply();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.inert = true;
    const leave = row.animate(
      [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: calm ? "none" : "scale(0.97)" },
      ],
      { duration: 150, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "forwards" },
    );
    const done = () => {
      apply();
      requestAnimationFrame(() => {
        leave.cancel();
        row.inert = false;
      });
    };
    leave.finished.then(done, done);
  };
  const all = data?.submissions ?? [];
  const count = (status: Status) => all.filter((s) => s.status === status).length;
  const shown = all.filter((s) => !byFilter[filter] || s.status === byFilter[filter]);
  const tiles = [
    { label: "In review", value: data && count("pending") },
    { label: "Approved", value: data && count("approved") },
    { label: "Not added", value: data && count("rejected") },
    { label: "Signed-up people", value: data?.members },
  ];

  return (
    <>
      <div className={cn("flex flex-wrap items-end justify-between gap-4", rise)}>
        <div>
          <h1 className="text-[clamp(30px,3.4vw,42px)] font-semibold leading-[1.08] tracking-[-0.04em]">Submissions</h1>
          <p className="mt-2 text-[15px] text-muted">
            Only admins see this page. Approving marks a film as accepted; adding it to the wall is still a deploy.
          </p>
        </div>
        <Segmented label="Filter by status" options={filters} value={filter} onChange={setFilter} />
      </div>
      <dl className={cn("mt-7 grid grid-cols-2 gap-2.5 md:grid-cols-4 [animation-delay:60ms]", rise)}>
        {tiles.map((tile) => (
          <div key={tile.label} className="flex flex-col-reverse rounded-[16px] bg-tile px-4 py-3.5 shadow-track">
            <dt className="text-[13px] text-muted">{tile.label}</dt>
            <dd className="text-[30px] font-semibold leading-[1.2] tabular-nums tracking-[-0.03em]">
              <Count value={tile.value} />
            </dd>
          </div>
        ))}
      </dl>
      <p role="alert" className="mt-3 min-h-5 text-[14px] font-medium text-brand-deep">
        {error && (
          <span key={error} className={appear}>
            {error}
          </span>
        )}
      </p>
      {!data && !error && (
        <div aria-hidden className={cn("grid gap-2.5 delay-200", appear)}>
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-[78px] rounded-[16px] bg-tile shadow-track" />
          ))}
        </div>
      )}
      {data && shown.length === 0 && (
        <p
          key={filter}
          className={cn("rounded-[16px] bg-tile px-4 py-12 text-center text-[15px] text-muted shadow-track", appear)}
        >
          Nothing here{filter === "All" ? " yet" : ` under "${filter}"`}.
        </p>
      )}
      <ul ref={list} className="grid gap-2.5">
        {shown.map((film, i) => (
          <li
            key={film.id}
            style={{ animationDelay: `${intro.current ? 120 + Math.min(i, 6) * 40 : 0}ms` }}
            className={cn(
              "grid items-center gap-x-5 gap-y-3 rounded-[16px] bg-paper p-4 shadow-card md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto]",
              "transition-shadow duration-200 ease-out hover:shadow-card-hover motion-reduce:transition-none",
              rise,
            )}
          >
            <div className="min-w-0">
              <p className="flex items-center gap-2.5 text-[17px] font-semibold tracking-[-0.02em]">
                <span className="truncate">{film.product}</span>
                <Pill status={film.status} />
              </p>
              <p className="mt-1 flex flex-wrap gap-x-4 text-[14px] text-muted">
                <span>{film.category}</span>
                <ExternalLink href={film.post} className={rowLink}>
                  Post on X <ArrowUpRight aria-hidden className={linkArrow} />
                </ExternalLink>
                <ExternalLink href={film.url} className={cn(rowLink, "min-w-0")}>
                  <span className="truncate">{film.url.replace(/^https?:\/\//, "")}</span>
                  <ArrowUpRight aria-hidden className={linkArrow} />
                </ExternalLink>
              </p>
              {film.note && <p className="mt-1.5 text-[14px] leading-[1.45] text-ink/70">"{film.note}"</p>}
            </div>
            <div className="flex min-w-0 items-center gap-2.5">
              {film.userImage ? (
                <img src={film.userImage} alt="" className="size-8 rounded-full object-cover" />
              ) : (
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-tile text-[13px] font-semibold shadow-track">
                  {film.userName?.slice(0, 1).toUpperCase()}
                </span>
              )}
              <p className="min-w-0 text-[14px] leading-[1.35]">
                <span className="block truncate font-semibold">
                  {film.userName}
                  {film.userHandle && <span className="font-normal text-muted"> @{film.userHandle}</span>}
                </span>
                <span className="block truncate text-muted">
                  {film.userEmail} · {formatDate(new Date(film.createdAt).toISOString())}
                </span>
              </p>
            </div>
            <div className="flex gap-2">
              {(["approved", "rejected", "pending"] as const).map(
                (status) =>
                  film.status !== status && (
                    <Button
                      key={status}
                      variant={status === "approved" ? "primary" : "secondary"}
                      onClick={(e) => mark(film.id, status, e.currentTarget.closest("li"))}
                      className="transition-[transform,background-color,box-shadow,opacity] starting:opacity-0"
                    >
                      {actions[status]}
                    </Button>
                  ),
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function AdminPage() {
  const { me } = useMe();
  const admin = me?.user?.role === "admin";
  return (
    <main className={cn("mx-auto min-h-[70dvh] max-w-[1280px] pb-20 pt-8 sm:pt-12", gutter)}>
      {me && !admin && (
        <div className={cn("mx-auto max-w-[420px] py-16 text-center", rise)}>
          <h1 className="text-[32px] font-semibold tracking-[-0.035em]">Admins only</h1>
          <p className="mt-2 text-[16px] leading-[1.5] text-muted">
            {me.user
              ? "This account is not an admin of viralhook."
              : "Sign in with the admin account to open the dashboard."}
          </p>
          <ButtonLink href="/submit" size="xl" className="mt-6">
            {me.user ? "Back to your films" : "Sign in"}
          </ButtonLink>
        </div>
      )}
      {admin && <Inbox />}
    </main>
  );
}

mountPage(<AdminPage />);
