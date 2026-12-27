import { categories, type Category } from "../data";
import { Segmented } from "./Segmented";

export type Filter = "All" | Category | "Saved";
export type Sort = "Latest" | "Most viewed";
const filters: Filter[] = ["All", ...categories, "Saved"];
const sorts: Sort[] = ["Latest", "Most viewed"];

type Props = {
  filter: Filter;
  onFilter: (f: Filter) => void;
  sort: Sort;
  onSort: (s: Sort) => void;
  savedCount: number;
};

export function FilterBar({ filter, onFilter, sort, onSort, savedCount }: Props) {
  return (
    <div data-intro="fade" className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:justify-between">
      <Segmented
        label="Filter films"
        fill
        options={filters}
        value={filter}
        onChange={onFilter}
        render={(f) =>
          f === "Saved" && savedCount > 0 ? (
            <>
              Saved <span className="ml-1 tabular-nums text-brand-deep">{savedCount}</span>
            </>
          ) : (
            f
          )
        }
      />
      <Segmented label="Sort films" options={sorts} value={sort} onChange={onSort} className="shrink-0" />
    </div>
  );
}
