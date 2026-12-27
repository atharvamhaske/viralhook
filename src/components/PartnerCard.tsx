import type { Sponsor } from "../data";
import { cn } from "../lib/utils";
import { focusRing } from "./Button";
import { cardClass, cardDelay, filmClass } from "./VideoCard";

export function PartnerCard({ index, sponsor }: { index: number; sponsor: Sponsor }) {
  return (
    <article style={cardDelay(index)} className={cardClass}>
      <a
        href={sponsor.url}
        target="_blank"
        rel="noopener sponsored"
        className={cn(
          filmClass,
          "grid place-content-center justify-items-center bg-paper p-5 text-center shadow-outline transition-[transform,background-color] duration-150 ease-out hover:bg-paper-hover active:scale-[0.985] motion-reduce:active:scale-100",
          focusRing,
        )}
      >
        {sponsor.logoUrl && <img src={sponsor.logoUrl} alt="" className="mb-3 size-12 rounded-xl" />}
        <span className="text-[20px] font-semibold tracking-[-0.025em]">{sponsor.name}</span>
        <span className="mt-1 max-w-[280px] text-[14px] leading-[1.45] text-muted">{sponsor.tagline}</span>
      </a>
      <p className="px-1 pb-1 pt-3 text-[13px] leading-9 text-muted">Sponsored</p>
    </article>
  );
}
