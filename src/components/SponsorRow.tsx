import { Plus } from "lucide-react";
import { sponsorship, type TierId } from "../data";
import { cn } from "../lib/utils";
import { Arrow, Button, focusRing } from "./Button";
import { gutter, h2 } from "./ui";

/** The tier is shown by size alone: the higher the tier, the larger the plate and the logo. */
const sizes: Record<TierId, { plate: string; logo: string; name: string }> = {
  diamond: { plate: "h-28 w-full sm:w-[380px]", logo: "size-12", name: "text-[26px]" },
  gold: { plate: "h-[88px] w-full sm:w-[280px]", logo: "size-9", name: "text-[20px]" },
  silver: { plate: "h-16 w-full sm:w-[200px]", logo: "size-6", name: "text-[15px]" },
};
const press =
  "transition-[transform,background-color,box-shadow,color] duration-150 ease-out active:scale-[0.985] motion-reduce:active:scale-100";

export function SponsorRow({ onSponsor }: { onSponsor: () => void }) {
  const { sponsors, tiers } = sponsorship;
  return (
    <section data-intro="fade" aria-labelledby="sponsors-title" className={cn("pb-16", gutter)}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="sponsors-title" className={h2}>
            Sponsors
          </h2>
          <p className="mt-1 text-[15px] text-muted">They keep the skill free. Their films lead the wall.</p>
        </div>
        <Button variant="secondary" onClick={onSponsor}>
          Become a sponsor
          <Arrow />
        </Button>
      </div>
      <div className="mt-5 grid gap-7 rounded-[24px] bg-tile px-4 py-8 sm:px-8">
        {tiers.map((tier) => {
          const size = sizes[tier.id];
          return (
            <div key={tier.id}>
              <h3 className="text-center text-[12px] font-semibold uppercase tracking-[0.14em] text-faint">
                {tier.name}
              </h3>
              <ul className="mt-3 flex flex-wrap justify-center gap-3">
                {sponsors
                  .filter((s) => s.tier === tier.id)
                  .map((s) => (
                    <li key={s.name} className="w-full sm:w-auto">
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener"
                        title={s.tagline}
                        className={cn(
                          "flex items-center justify-center gap-3 rounded-[18px] bg-paper font-semibold tracking-[-0.03em] shadow-outline hover:bg-paper-hover active:shadow-outline-pressed",
                          size.plate,
                          size.name,
                          press,
                          focusRing,
                        )}
                      >
                        {s.logoUrl && <img src={s.logoUrl} alt="" className={cn("object-contain", size.logo)} />}
                        {s.name}
                      </a>
                    </li>
                  ))}
                <li className="w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={onSponsor}
                    className={cn(
                      "flex items-center justify-center gap-1.5 rounded-[18px] text-[14px] font-medium text-muted shadow-track hover:bg-tile-hover hover:text-ink",
                      size.plate,
                      press,
                      focusRing,
                    )}
                  >
                    <Plus aria-hidden className="size-4" />
                    Your logo here
                    <span className="sr-only">, {tier.name} sponsor</span>
                  </button>
                </li>
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
