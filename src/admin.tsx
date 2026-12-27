import { ArrowUpRight } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button, ButtonLink } from "./components/Button";
import { mountPage } from "./components/Page";
import { Segmented } from "./components/Segmented";
import { Pill } from "./components/StatusPill";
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

  const mark = (id: number, status: Status) =>
    api(`/api/admin/submissions/${id}`, { status }).then(load, (e: Error) => setError(e.message));
  const all = data?.submissions ?? [];
  const count = (status: Status) => all.filter((s) => s.status === status).length;
  const shown = all.filter((s) => !byFilter[filter] || s.status === byFilter[filter]);
  const tiles = [
    { label: "In review", value: count("pending") },
    { label: "Approved", value: count("approved") },
    { label: "Not added", value: count("rejected") },
    { label: "Signed-up people", value: data?.members ?? 0 },
  ];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[clamp(30px,3.4vw,42px)] font-semibold leading-[1.08] tracking-[-0.04em]">Submissions</h1>
          <p className="mt-2 text-[15px] text-muted">
            Only admins see this page. Approving marks a film as accepted; adding it to the wall is still a deploy.
          </p>
        </div>
        <Segmented label="Filter by status" options={filters} value={filter} onChange={setFilter} />
      </div>
      <dl className="mt-7 grid grid-cols-2 gap-2.5 md:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.label} className="flex flex-col-reverse rounded-[16px] bg-tile px-4 py-3.5 shadow-track">
            <dt className="text-[13px] text-muted">{tile.label}</dt>
            <dd className="text-[30px] font-semibold leading-[1.2] tabular-nums tracking-[-0.03em]">{tile.value}</dd>
          </div>
        ))}
      </dl>
      <p role="alert" className="mt-3 min-h-5 text-[14px] font-medium text-brand-deep">
        {error}
      </p>
      {data && shown.length === 0 && (
        <p className="rounded-[16px] bg-tile px-4 py-12 text-center text-[15px] text-muted shadow-track">
          Nothing here{filter === "All" ? " yet" : ` under "${filter}"`}.
        </p>
      )}
      <ul className="grid gap-2.5">
        {shown.map((film) => (
          <li
            key={film.id}
            className="grid items-center gap-x-5 gap-y-3 rounded-[16px] bg-paper p-4 shadow-card md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto]"
          >
            <div className="min-w-0">
              <p className="flex items-center gap-2.5 text-[17px] font-semibold tracking-[-0.02em]">
                <span className="truncate">{film.product}</span>
                <Pill status={film.status} />
              </p>
              <p className="mt-1 flex flex-wrap gap-x-4 text-[14px] text-muted">
                <span>{film.category}</span>
                <ExternalLink href={film.post} className="inline-flex items-center gap-0.5 font-medium text-ink">
                  Post on X <ArrowUpRight aria-hidden className="size-3.5" />
                </ExternalLink>
                <ExternalLink href={film.url} className="inline-flex min-w-0 items-center gap-0.5 font-medium text-ink">
                  <span className="truncate">{film.url.replace(/^https?:\/\//, "")}</span>
                  <ArrowUpRight aria-hidden className="size-3.5 shrink-0" />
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
              {film.status !== "approved" && <Button onClick={() => mark(film.id, "approved")}>Approve</Button>}
              {film.status !== "rejected" && (
                <Button variant="secondary" onClick={() => mark(film.id, "rejected")}>
                  Reject
                </Button>
              )}
              {film.status !== "pending" && (
                <Button variant="secondary" onClick={() => mark(film.id, "pending")}>
                  Back to review
                </Button>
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
        <div className="mx-auto max-w-[420px] py-16 text-center">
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
