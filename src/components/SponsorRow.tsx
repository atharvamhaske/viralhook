import { Plus } from "lucide-react";
import { sponsorship, type TierId } from "../data";
import { cn } from "../lib/utils";
import { Arrow, focusRing } from "./Button";
import { gutter } from "./ui";

/** The tier is shown by size alone: the higher the tier, the larger the plate and the logo. */
const sizes: Record<TierId, { plate: string; logo: string; name: string }> = {
  diamond: { plate: "h-36 w-full sm:w-[440px]", logo: "size-14", name: "text-[32px]" },
  gold: { plate: "h-28 w-full sm:w-[340px]", logo: "size-10", name: "text-[24px]" },
  silver: { plate: "h-24 w-full sm:w-[280px]", logo: "size-8", name: "text-[19px]" },
};
const label = "text-[12px] font-semibold uppercase tracking-[0.16em] text-faint";
const press =
  "transition-[transform,background-color,box-shadow,color] duration-150 ease-out active:scale-[0.985] motion-reduce:active:scale-100";

export function SponsorRow({ onSponsor }: { onSponsor: () => void }) {
  const { sponsors, tiers } = sponsorship;
  const filled = tiers.filter((tier) => sponsors.some((s) => s.tier === tier.id));
  return (
    <section data-intro="fade" aria-labelledby="sponsors-title" className={cn("pb-24 pt-6 text-center", gutter)}>
      <h2
        id="sponsors-title"
        className="mx-auto max-w-[560px] text-[clamp(28px,3vw,40px)] font-semibold leading-[1.1] tracking-[-0.035em]"
      >
        Backed by products that launched here first
      </h2>
      {filled.map((tier) => (
        <div key={tier.id} className="mt-9">
          <h3 className={label}>{tier.name}</h3>
          <ul className="mt-4 flex flex-wrap justify-center gap-4">
            {sponsors
              .filter((s) => s.tier === tier.id)
              .map((s) => (
                <li key={s.name} className="w-full sm:w-auto">
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener"
                    className={cn(
                      "flex flex-col items-center justify-center gap-2 rounded-[24px] bg-paper shadow-outline hover:bg-paper-hover active:shadow-outline-pressed",
                      sizes[tier.id].plate,
                      press,
                      focusRing,
                    )}
                  >
                    <span
                      className={cn("flex items-center gap-3 font-semibold tracking-[-0.035em]", sizes[tier.id].name)}
                    >
                      {s.logoUrl && (
                        <img src={s.logoUrl} alt="" className={cn("object-contain", sizes[tier.id].logo)} />
                      )}
                      {s.name}
                    </span>
                    <span className="max-w-[80%] truncate text-[13px] text-muted">{s.tagline}</span>
                  </a>
                </li>
              ))}
          </ul>
        </div>
      ))}
      <div className="mt-9">
        <h3 className={label}>Open slots</h3>
        <ul className="mt-4 flex flex-wrap justify-center gap-4">
          {tiers.map((tier) => (
            <li key={tier.id} className="w-full sm:w-auto">
              <button
                type="button"
                onClick={onSponsor}
                className={cn(
                  "flex h-24 w-full flex-col items-center justify-center gap-1.5 rounded-[22px] bg-tile text-muted shadow-track hover:bg-tile-hover hover:text-ink sm:w-[280px]",
                  press,
                  focusRing,
                )}
              >
                <span className="flex items-center gap-1.5 text-[15px] font-medium">
                  <Plus aria-hidden className="size-4" />
                  Your logo here
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
                  {tier.name} sponsor
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <button
        type="button"
        onClick={onSponsor}
        className={cn(
          "group mt-8 inline-flex items-center gap-1.5 rounded-md text-[15px] font-medium text-ink/80 transition-colors duration-150 hover:text-ink",
          focusRing,
        )}
      >
        Become a sponsor
        <Arrow />
      </button>
    </section>
  );
}
