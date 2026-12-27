import { Fragment, useMemo, useRef, useState } from "react";
import { goldSponsor, pinRank, videos } from "../data";
import { cn } from "../lib/utils";
import { Button } from "./Button";
import { FilterBar, type Filter, type Sort } from "./FilterBar";
import { IntroTile } from "./IntroTile";
import { PartnerCard } from "./PartnerCard";
import { gutter } from "./ui";
import { VideoCard } from "./VideoCard";

const PARTNER_POSITION = 5;

type Props = {
  query: string;
  onQuery: (query: string) => void;
  saved: string[];
  onSave: (id: string) => void;
  onOpen: (id: string) => void;
  onSubmit: () => void;
  onSlot: (site: string) => void;
};

export function Gallery({ query, onQuery, saved, onSave, onOpen, onSubmit, onSlot }: Props) {
  const [filter, setFilter] = useState<Filter>("All");
  const [sort, setSort] = useState<Sort>("Latest");
  const wall = useRef<HTMLDivElement>(null);
  const focusWall = () => wall.current?.focus({ preventScroll: true });

  const shown = useMemo(() => {
    const words = query.trim().toLowerCase().replace(/^@/, "");
    return videos
      .filter((v) => filter === "All" || (filter === "Saved" ? saved.includes(v.id) : v.categories.includes(filter)))
      .filter((v) =>
        [v.product, v.creatorName, v.xHandle, ...v.categories].some((t) => t.toLowerCase().includes(words)),
      )
      .sort(
        (a, b) =>
          pinRank(a.id) - pinRank(b.id) ||
          (sort === "Most viewed" ? (b.views ?? -1) - (a.views ?? -1) : 0) ||
          b.date.localeCompare(a.date),
      );
  }, [filter, sort, query, saved]);

  const browsing = filter === "All" && !query.trim();
  const sponsored = browsing && goldSponsor;
  const partnerAt = Math.min(PARTNER_POSITION, shown.length);

  return (
    <section aria-label="Films" className={cn("pb-16 pt-1", gutter)}>
      <FilterBar filter={filter} onFilter={setFilter} sort={sort} onSort={setSort} savedCount={saved.length} />
      <p role="status" className="sr-only">
        {shown.length === 0 ? "No films match" : `${shown.length} films shown`}
      </p>
      <div
        ref={wall}
        tabIndex={-1}
        className={cn("-mx-2 mt-3 grid grid-cols-1 gap-y-2 outline-none sm:grid-cols-2 lg:grid-cols-3", {
          "min-[1800px]:grid-cols-4": videos.length >= 7,
        })}
      >
        <IntroTile onSubmit={onSubmit} onSlot={onSlot} />
        {shown.map((video, i) => (
          <Fragment key={video.id}>
            {sponsored && i === partnerAt && <PartnerCard index={i} sponsor={sponsored} />}
            <VideoCard
              video={video}
              index={sponsored && i >= partnerAt ? i + 1 : i}
              saved={saved.includes(video.id)}
              onSave={() => {
                onSave(video.id);
                if (filter === "Saved") focusWall();
              }}
              onOpen={() => onOpen(video.id)}
            />
          </Fragment>
        ))}
        {sponsored && partnerAt >= shown.length && <PartnerCard index={partnerAt} sponsor={sponsored} />}
        {shown.length === 0 && (
          <div className="flex flex-col items-start justify-center gap-1 px-2 py-8 lg:col-span-2">
            <p className="text-[16px] font-semibold tracking-[-0.02em]">
              {filter === "Saved" && !query ? "Nothing saved yet" : "No films match"}
            </p>
            <p className="max-w-[340px] text-[14px] leading-[1.5] text-muted">
              {filter === "Saved" && !query
                ? "Press the bookmark on a film to keep it here. Saves stay in this browser."
                : "Try another product, handle or category."}
            </p>
            <Button
              variant="secondary"
              onClick={() => {
                setFilter("All");
                onQuery("");
                focusWall();
              }}
              className="mt-3"
            >
              Show all films
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
