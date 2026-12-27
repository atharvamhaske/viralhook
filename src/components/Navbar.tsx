import { Search } from "lucide-react";
import { useEffect, useRef } from "react";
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
];

/** Pass `query` and `onQuery` on the wall to show the search field; other pages leave them out. */
export function Navbar({ query, onQuery }: { query?: string; onQuery?: (query: string) => void }) {
  const search = useRef<HTMLInputElement>(null);
  const here = location.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";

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
        <a href="/" aria-label="viralhook, home" className={cn("mr-1 shrink-0 rounded-md sm:mr-3", focusRing)}>
          <Wordmark className="text-[19px]" />
        </a>
        <nav aria-label="Main" className="flex items-center text-[15px] font-medium leading-none">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              aria-current={here === link.href ? "page" : undefined}
              className={cn(
                "flex h-8 items-center rounded-lg px-2 text-ink/60 transition-colors duration-150 hover:bg-tile hover:text-ink aria-[current]:text-ink sm:px-3",
                { "hidden sm:flex": link.href === "/" },
                focusRing,
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>
        <span className="grow" />
        {onQuery && (
          <label className="flex h-8 min-w-0 max-w-60 grow items-center gap-2 rounded-[10px] bg-tile px-2.5 text-faint transition-[background-color,box-shadow] duration-150 focus-within:bg-paper focus-within:shadow-outline hover:bg-tile-hover focus-within:hover:bg-paper">
            <Search aria-hidden className="size-4 shrink-0" />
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
            <kbd className="hidden shrink-0 rounded-[5px] bg-paper px-1.5 py-px font-sans text-[11px] font-medium shadow-outline lg:inline">
              {isMac ? "⌘K" : "Ctrl K"}
            </kbd>
          </label>
        )}
        <StarButton size="sm" className="hidden md:inline-flex" />
        <CopyButton size="sm" text={site.install} label="Install skill" className="hidden sm:inline-flex" />
      </div>
    </header>
  );
}
