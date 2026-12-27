import { Search } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { categories, type Category } from "../data";
import { cn } from "../lib/utils";
import { focusRing } from "./Button";

export type Filter = "All" | Category | "Saved";
export type Sort = "Latest" | "Most viewed";
const filters: Filter[] = ["All", ...categories, "Saved"];
const sorts: Sort[] = ["Latest", "Most viewed"];
const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);

type Props = {
  filter: Filter;
  onFilter: (f: Filter) => void;
  sort: Sort;
  onSort: (s: Sort) => void;
  query: string;
  onQuery: (q: string) => void;
  savedCount: number;
};

export function FilterBar({ filter, onFilter, sort, onSort, query, onQuery, savedCount }: Props) {
  const list = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [marker, setMarker] = useState({ x: 0, width: 0 });

  useLayoutEffect(() => {
    const measure = () => {
      const tab = list.current?.querySelector<HTMLElement>("[aria-pressed=true]");
      if (tab) setMarker({ x: tab.offsetLeft, width: tab.offsetWidth });
    };
    measure();
    const observer = new ResizeObserver(measure);
    list.current?.querySelectorAll("button").forEach((b) => observer.observe(b));
    return () => observer.disconnect();
  }, [filter]);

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
    <div className="flex flex-col gap-4 border-b border-line lg:flex-row lg:items-end lg:justify-between">
      <div
        ref={list}
        role="group"
        aria-label="Filter films"
        className="relative -mx-1 flex gap-5 overflow-x-auto px-1 [scrollbar-width:none] lg:order-first lg:overflow-visible"
      >
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => onFilter(f)}
            className={cn(
              "shrink-0 rounded-sm pb-3.5 pt-2 text-[14px] text-muted transition-colors duration-150 hover:text-ink aria-pressed:text-ink",
              focusRing,
              "focus-visible:-outline-offset-2",
            )}
          >
            {f}
            {f === "Saved" && savedCount > 0 && (
              <span className="ml-1 font-mono text-[11px] tabular-nums text-accent-dark">{savedCount}</span>
            )}
          </button>
        ))}
        <span
          aria-hidden
          style={{ transform: `translateX(${marker.x}px) scaleX(${marker.width})` }}
          className="absolute bottom-0 left-0 h-0.5 w-px origin-left bg-accent transition-transform duration-200 ease-out motion-reduce:transition-none"
        />
      </div>
      <div className="order-first flex items-center justify-between gap-4 lg:order-last lg:pb-2.5">
        <div role="group" aria-label="Sort films" className="flex shrink-0 gap-3 text-[13px]">
          {sorts.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={sort === s}
              onClick={() => onSort(s)}
              className={cn(
                "rounded-sm py-1.5 text-faint transition-colors duration-150 hover:text-ink aria-pressed:font-medium aria-pressed:text-ink",
                focusRing,
              )}
            >
              {s}
            </button>
          ))}
        </div>
        <label className="flex h-9 min-w-0 items-center gap-2 rounded-lg border border-line bg-paper px-2.5 text-faint transition-colors duration-150 focus-within:border-accent hover:border-key-line focus-within:hover:border-accent">
          <Search aria-hidden className="size-3.5 shrink-0" />
          <input
            ref={search}
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && (query ? onQuery("") : e.currentTarget.blur())}
            aria-label="Search by product, creator or category"
            placeholder="Search"
            className="w-full min-w-0 bg-transparent text-[16px] text-ink outline-none placeholder:text-faint sm:w-32 sm:text-[13px] [&::-webkit-search-cancel-button]:hidden"
          />
          <kbd className="hidden shrink-0 font-mono text-[11px] sm:inline">{isMac ? "⌘K" : "Ctrl K"}</kbd>
        </label>
      </div>
    </div>
  );
}
