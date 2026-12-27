import { Plus } from "lucide-react";
import { sponsorship, type TierId } from "../data";
import { cn } from "../lib/utils";
import { Arrow, focusRing } from "./Button";
import { gutter } from "./ui";

/** The tier is shown by size alone: the higher the tier, the larger the plate and the logo. */
const sizes: Record<TierId, { size: string; plate: string; logo: string; name: string }> = {
  diamond: { size: "440 × 144", plate: "h-36 w-full sm:w-[440px]", logo: "size-14", name: "text-[32px]" },
  gold: { size: "340 × 112", plate: "h-28 w-full sm:w-[340px]", logo: "size-10", name: "text-[24px]" },
  silver: { size: "280 × 96", plate: "h-24 w-full sm:w-[280px]", logo: "size-8", name: "text-[19px]" },
};
const label = "text-[12px] font-semibold uppercase tracking-[0.16em] text-faint";
const lift =
  "transition-[transform,background-color,box-shadow,color] duration-200 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.985] active:duration-150 motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100";

export function SponsorRow() {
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
                      "flex items-center justify-center rounded-[24px] bg-paper shadow-outline hover:shadow-card-hover active:bg-paper-hover active:shadow-outline-pressed",
                      sizes[tier.id].plate,
                      lift,
                      focusRing,
                    )}
                  >
                    <span
                      className={cn(
                        "flex items-center gap-3 font-semibold tracking-[-0.035em]",
                        { "font-['Geist_Pixel'] font-normal tracking-[-0.04em]": s.nameFont === "geist-pixel" },
                        sizes[tier.id].name,
                      )}
                    >
                      {s.logoUrl && (
                        <img src={s.logoUrl} alt="" className={cn("object-contain", sizes[tier.id].logo)} />
                      )}
                      <span>
                        {s.name}
                        {s.nameSuffix && <span className="text-faint">{s.nameSuffix}</span>}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
          </ul>
        </div>
      ))}
      <div className="mt-9">
        <h3 className={label}>Open slots</h3>
        <ul className="mt-4 flex flex-wrap items-center justify-center gap-4">
          {tiers.map((tier) => (
            <li key={tier.id} className="w-full sm:w-auto">
              <a
                href="/sponsor#plans"
                className={cn(
                  "group/slot flex flex-col items-center justify-center gap-1.5 rounded-[22px] bg-tile text-muted shadow-track hover:bg-paper hover:text-ink hover:shadow-card active:bg-tile-hover active:shadow-track",
                  sizes[tier.id].plate,
                  lift,
                  focusRing,
                )}
              >
                <span className="flex items-center gap-1.5 text-[15px] font-medium">
                  <Plus
                    aria-hidden
                    className="size-4 transition-transform duration-200 ease-out group-hover/slot:rotate-90 motion-reduce:transition-none motion-reduce:group-hover/slot:rotate-0"
                  />
                  Your logo here
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
                  {tier.name} · {sizes[tier.id].size}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <a
        href="/sponsor"
        className={cn(
          "group mt-8 inline-flex items-center gap-1.5 rounded-md text-[15px] font-medium text-ink/80 transition-[color,transform] duration-150 ease-out hover:text-ink active:scale-[0.97] motion-reduce:active:scale-100",
          focusRing,
        )}
      >
        Become a sponsor
        <Arrow />
      </a>
    </section>
  );
}
