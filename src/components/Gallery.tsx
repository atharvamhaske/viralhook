import { Fragment, useMemo, useRef, useState } from "react";
import { sponsors, videos } from "../data";
import { cn } from "../lib/utils";
import { FilterBar, type Filter, type Sort } from "./FilterBar";
import { PartnerCard, SubmitCard } from "./GridCards";
import { gutter, h2, textLink } from "./ui";
import { VideoCard } from "./VideoCard";

type Props = {
  saved: string[];
  onSave: (id: string) => void;
  onOpen: (id: string) => void;
  onSubmit: () => void;
  onSponsor: () => void;
};

export function Gallery({ saved, onSave, onOpen, onSubmit, onSponsor }: Props) {
  const [filter, setFilter] = useState<Filter>("All");
  const [sort, setSort] = useState<Sort>("Latest");
  const [query, setQuery] = useState("");
  const title = useRef<HTMLHeadingElement>(null);
  const focusTitle = () => title.current?.focus({ preventScroll: true });

  const shown = useMemo(() => {
    const words = query.trim().toLowerCase().replace(/^@/, "");
    return videos
      .filter((v) => filter === "All" || (filter === "Saved" ? saved.includes(v.id) : v.categories.includes(filter)))
      .filter((v) => [v.product, v.creatorName, v.xHandle, ...v.categories].some((t) => t.toLowerCase().includes(words)))
      .sort((a, b) =>
        sort === "Latest" ? b.date.localeCompare(a.date) : (b.views ?? -1) - (a.views ?? -1) || b.date.localeCompare(a.date),
      );
  }, [filter, sort, query, saved]);

  const browsing = filter === "All" && !query.trim();
  const partnerAt = Math.min(sponsors.gridPosition, shown.length + 1) - 1;

  return (
    <section id="films" aria-labelledby="films-title" className={cn("pb-12 pt-9 sm:pb-14", gutter)}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h2 ref={title} tabIndex={-1} id="films-title" className={cn(h2, "flex items-start gap-1.5 outline-none")}>
          Films
          <span className="mt-1 font-mono text-[12px] tracking-normal tabular-nums text-accent-dark">[{shown.length}]</span>
        </h2>
        <p className="text-[12px] text-faint">Films flash quickly in the opening seconds. Hover previews skip that part.</p>
      </div>
      <FilterBar
        filter={filter}
        onFilter={setFilter}
        sort={sort}
        onSort={setSort}
        query={query}
        onQuery={setQuery}
        savedCount={saved.length}
      />
      <p role="status" className="sr-only">
        {shown.length === 0 ? "No films match" : `${shown.length} films shown`}
      </p>
      {shown.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((video, i) => (
            <Fragment key={video.id}>
              {browsing && i === partnerAt && <PartnerCard onSponsor={onSponsor} />}
              <VideoCard
                video={video}
                index={i}
                saved={saved.includes(video.id)}
                onSave={() => {
                  onSave(video.id);
                  if (filter === "Saved") focusTitle();
                }}
                onOpen={() => onOpen(video.id)}
              />
            </Fragment>
          ))}
          {browsing && partnerAt >= shown.length && <PartnerCard onSponsor={onSponsor} />}
          {browsing && <SubmitCard cards={shown.length + 1} onSubmit={onSubmit} />}
        </div>
      ) : (
        <div className="grid min-h-[280px] place-content-center justify-items-center gap-2 text-center">
          <p className="font-medium">{filter === "Saved" && !query ? "Nothing saved yet" : "No films match"}</p>
          <p className="max-w-[320px] text-[14px] leading-[1.7] text-muted">
            {filter === "Saved" && !query
              ? "Press the bookmark on a film to keep it here. Saves stay in this browser."
              : "Try another product, handle or category."}
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter("All");
              setQuery("");
              focusTitle();
            }}
            className={cn(textLink, "text-[14px] font-medium text-accent-dark")}
          >
            Show all films
          </button>
        </div>
      )}
    </section>
  );
}
