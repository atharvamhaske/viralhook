import { totalViews, videos } from "../data";
import { cn, compact } from "../lib/utils";
import { Arrow, Button } from "./Button";
import { textLink } from "./ui";

export function IntroTile({ onSubmit, onSlot }: { onSubmit: () => void; onSlot: (site: string) => void }) {
  return (
    <div
      data-intro="fade"
      className="flex animate-rise flex-col justify-center px-2 py-6 motion-reduce:animate-none sm:py-2 [container-type:inline-size]"
    >
      <h1 className="text-[clamp(36px,13.4cqw,92px)] font-semibold leading-[1.02] tracking-[-0.045em]">
        One{" "}
        <span className="relative inline-block">
          URL
          <span
            aria-hidden
            className="absolute -inset-x-[0.09em] inset-y-0 animate-sweep rounded-[0.14em] bg-brand px-[0.09em] text-white motion-reduce:animate-none"
          >
            URL
          </span>
        </span>
        .
        <br />
        Seven seconds.
      </h1>
      <p className="mt-4 max-w-[460px] text-[17px] leading-[1.5] text-muted">
        <strong className="font-semibold text-ink">{compact(totalViews)} views on X</strong> from {videos.length} films,
        and every one started as a pasted link. Give your agent yours and post your launch tonight.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSlot(new FormData(e.currentTarget).get("site")?.toString().trim() ?? "");
        }}
        className="mt-5 flex max-w-[440px] items-center gap-1.5 rounded-[14px] bg-tile p-1.5 shadow-track transition-colors duration-150 focus-within:bg-paper"
      >
        <input
          name="site"
          type="text"
          inputMode="url"
          autoComplete="url"
          aria-label="Your product's website"
          placeholder="your-site.com"
          className="h-9 min-w-0 grow bg-transparent px-2.5 text-[16px] outline-none placeholder:text-faint sm:text-[15px]"
        />
        <Button type="submit" className="shrink-0">
          Get a slot
          <Arrow />
        </Button>
      </form>
      <p className="mt-3 text-[14px] text-muted">
        Sponsor slots lead the wall. Made a film already?{" "}
        <button type="button" onClick={onSubmit} className={cn(textLink, "font-medium text-ink")}>
          Submit it free
        </button>
      </p>
    </div>
  );
}
