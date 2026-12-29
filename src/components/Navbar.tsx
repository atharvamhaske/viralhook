import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { site } from "../data";
import { cn } from "../lib/utils";
import { CopyButton, focusRing } from "./Button";
import { StarButton } from "./StarButton";
import { gutter, Wordmark } from "./ui";

const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);
const links = [
  { href: "/", label: "Films" },
  { href: "/submit", label: "Submit" },
  { href: "/sponsor", label: "Sponsor" },
  { href: "/pro", label: "Pro" },
];
/** Where the pill sits for each link. "Films" and "Submit" are hidden on phones, so the other two move up there. */
const places = [
  "hidden translate-x-0 sm:block",
  "hidden sm:block sm:translate-x-full",
  "translate-x-0 sm:translate-x-[200%]",
  "translate-x-full sm:translate-x-[300%]",
];
const rise = "animate-rise [animation-fill-mode:backwards] motion-reduce:animate-none";

/** Pass `query` and `onQuery` on the wall to show the search field; other pages leave them out. */
export function Navbar({ query, onQuery }: { query?: string; onQuery?: (query: string) => void }) {
  const search = useRef<HTMLInputElement>(null);
  const here = location.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
  const current = links.findIndex((link) => link.href === here);
  const [pill, setPill] = useState({ at: Math.max(current, 0), on: current >= 0, slide: false });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && !document.querySelector("dialog[open]")) {
        e.preventDefault();
        search.current?.focus();
        search.current?.select();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header data-intro="fade" className={cn("sticky top-0 z-20 pt-2", gutter)}>
      <div className="flex h-[52px] items-center gap-1 rounded-2xl bg-paper/90 pl-3.5 pr-2.5 shadow-outline backdrop-blur-md sm:gap-2">
        <a
          href="/"
          aria-label="viralhook, home"
          className={cn(
            "mr-1 flex h-8 shrink-0 items-center rounded-md transition-transform duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100 sm:mr-3",
            rise,
            focusRing,
          )}
        >
          <Wordmark className="text-[19px]" />
        </a>
        <nav
          aria-label="Main"
          onPointerLeave={() =>
            setPill((p) => (current >= 0 ? { at: current, on: true, slide: true } : { ...p, on: false }))
          }
          className={cn(
            "relative grid shrink-0 auto-cols-fr grid-flow-col text-[15px] font-medium leading-none [animation-delay:50ms]",
            rise,
          )}
        >
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-y-0 left-0 w-1/2 rounded-lg bg-tile opacity-0 transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-opacity sm:w-1/4",
              places[pill.at],
              { "opacity-100": pill.on, "transition-opacity": !pill.slide },
            )}
          />
          {links.map((link, i) => (
            <a
              key={link.href}
              href={link.href}
              aria-current={i === current ? "page" : undefined}
              onPointerEnter={(e) => e.pointerType === "mouse" && setPill((p) => ({ at: i, on: true, slide: p.on }))}
              className={cn(
                "relative flex h-8 items-center justify-center rounded-lg px-2 text-ink/60 transition-[color,transform] duration-150 ease-out hover:text-ink active:scale-[0.97] aria-[current]:text-ink motion-reduce:active:scale-100 sm:px-3",
                { "hidden sm:flex": link.href === "/" || link.href === "/submit" },
                focusRing,
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>
        <span className="grow" />
        {onQuery && (
          <label
            className={cn(
              "group/search flex h-8 min-w-0 max-w-60 grow cursor-text items-center gap-2 rounded-[10px] bg-tile px-2.5 text-faint transition-[background-color,box-shadow] duration-150 ease-out [animation-delay:100ms] focus-within:bg-paper focus-within:shadow-outline hover:bg-tile-hover focus-within:hover:bg-paper",
              rise,
            )}
          >
            <Search
              aria-hidden
              className="size-4 shrink-0 transition-colors duration-150 ease-out group-focus-within/search:text-ink"
            />
            <input
              ref={search}
              type="search"
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && (query ? onQuery("") : e.currentTarget.blur())}
              aria-label="Search by product, creator or category"
              placeholder="Search"
              className="w-full min-w-0 bg-transparent text-[16px] text-ink outline-none placeholder:text-transparent sm:text-[14px] sm:placeholder:text-faint [&::-webkit-search-cancel-button]:hidden"
            />
            <kbd className="hidden shrink-0 rounded-[5px] bg-paper px-1.5 py-px font-sans text-[11px] font-medium shadow-outline transition-opacity duration-150 ease-out group-focus-within/search:opacity-0 lg:inline">
              {isMac ? "⌘K" : "Ctrl K"}
            </kbd>
          </label>
        )}
        <StarButton size="sm" className={cn("hidden [animation-delay:150ms] md:inline-flex", rise)} />
        <CopyButton
          size="sm"
          text={site.install}
          label="Install skill"
          className={cn("hidden [animation-delay:200ms] sm:inline-flex", rise)}
        />
      </div>
    </header>
  );
}
