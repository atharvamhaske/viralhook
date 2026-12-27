import { ArrowUpRight, ChevronRight } from "lucide-react";
import { sponsorship } from "../data";
import { cn } from "../lib/utils";
import { focusRing } from "./Button";
import { TierBadge } from "./TierBadge";
import { gutter, h2 } from "./ui";

const raised =
  "bg-paper shadow-outline transition-[transform,background-color,box-shadow] duration-150 ease-out hover:bg-paper-hover active:scale-[0.985] active:shadow-outline-pressed motion-reduce:active:scale-100";

export function SponsorRow({ onSponsor }: { onSponsor: () => void }) {
  const { sponsors, tiers } = sponsorship;
  return (
    <section data-intro="fade" aria-labelledby="sponsors-title" className={cn("pb-16", gutter)}>
      {sponsors.length > 0 && (
        <>
          <h2 id="sponsors-title" className={h2}>
            Sponsors
          </h2>
          <ul className="mb-12 mt-5 grid gap-3 md:grid-cols-2 md:gap-4">
            {sponsors.map((s) => (
              <li key={s.name}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener"
                  className={cn("group flex items-center gap-4 rounded-[20px] p-4 pr-5", raised, focusRing)}
                >
                  <span className="grid size-14 shrink-0 place-items-center rounded-[14px] bg-tile shadow-track">
                    {s.logoUrl && (
                      <img src={s.logoUrl} alt="" width={36} height={36} className="size-9 object-contain" />
                    )}
                  </span>
                  <span className="min-w-0 grow">
                    <span className="flex items-center gap-2">
                      <span className="text-[17px] font-semibold tracking-[-0.02em]">{s.name}</span>
                      <span className="rounded-full bg-tile px-2 py-0.5 text-[12px] font-medium capitalize text-muted shadow-track">
                        {s.tier}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-[14px] leading-[1.45] text-muted">{s.tagline}</span>
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    className="size-4 shrink-0 text-faint transition-transform duration-150 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
                  />
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
      <h2 id={sponsors.length > 0 ? undefined : "sponsors-title"} className={h2}>
        Put your launch in front of builders
      </h2>
      <p className="mt-1 text-[15px] text-muted">Three ways to sponsor the wall and the GitHub repo.</p>
      <ul className="mt-5 grid gap-3 md:grid-cols-3 md:gap-4">
        {tiers.map((tier) => (
          <li key={tier.id}>
            <button
              type="button"
              onClick={onSponsor}
              className={cn(
                "group flex w-full items-center gap-3.5 rounded-[18px] p-3.5 pr-4 text-left",
                raised,
                focusRing,
              )}
            >
              <TierBadge tier={tier.id} />
              <span className="min-w-0 grow">
                <span className="block text-[15px] font-semibold tracking-[-0.02em]">{tier.name}</span>
                <span className="block truncate text-[14px] text-muted">{tier.headline}</span>
              </span>
              <ChevronRight
                aria-hidden
                className="size-4 shrink-0 text-faint transition-transform duration-150 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none"
              />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
