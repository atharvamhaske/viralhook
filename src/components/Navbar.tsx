import { Search } from "lucide-react";
import { useEffect, useRef } from "react";
import { site } from "../data";
import { cn } from "../lib/utils";
import { CopyButton, focusRing } from "./Button";
import { StarButton } from "./StarButton";
import { gutter, textLink, Wordmark } from "./ui";

const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);
const item = cn(textLink, "flex h-8 items-center rounded-lg px-3 font-medium");

type Props = { query: string; onQuery: (query: string) => void; onSubmit: () => void; onSponsor: () => void };

export function Navbar({ query, onQuery, onSubmit, onSponsor }: Props) {
  const search = useRef<HTMLInputElement>(null);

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
    <header
      data-intro="fade"
      className={cn("sticky top-0 z-20 flex h-14 items-center gap-3 bg-canvas/85 backdrop-blur-md", gutter)}
    >
      <a href="/" className={cn("rounded-md", focusRing)}>
        <Wordmark className="text-[19px]" />
      </a>
      <nav aria-label="Main" className="hidden items-center text-[14px] text-muted md:flex">
        <button type="button" onClick={onSubmit} className={item}>
          Submit
        </button>
        <button type="button" onClick={onSponsor} className={item}>
          Sponsor
        </button>
      </nav>
      <label className="ml-auto flex h-8 min-w-0 max-w-64 grow items-center gap-2 rounded-[10px] bg-tile px-2.5 text-faint transition-[background-color,box-shadow] duration-150 focus-within:bg-paper focus-within:shadow-outline hover:bg-tile-hover focus-within:hover:bg-paper">
        <Search aria-hidden className="size-4 shrink-0" />
        <input
          ref={search}
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && (query ? onQuery("") : e.currentTarget.blur())}
          aria-label="Search by product, creator or category"
          placeholder="Search films"
          className="w-full min-w-0 bg-transparent text-[16px] text-ink outline-none placeholder:text-faint sm:text-[14px] [&::-webkit-search-cancel-button]:hidden"
        />
        <kbd className="hidden shrink-0 rounded-[5px] bg-paper px-1.5 py-px font-sans text-[11px] font-medium shadow-outline sm:inline">
          {isMac ? "⌘K" : "Ctrl K"}
        </kbd>
      </label>
      <StarButton size="sm" className="hidden sm:inline-flex" />
      <CopyButton size="sm" text={site.install} label="Install skill" className="hidden sm:inline-flex" />
    </header>
  );
}
