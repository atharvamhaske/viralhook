import { sponsors } from "../data";
import { cn } from "../lib/utils";
import { Arrow, Button, ButtonLink } from "./Button";
import { kicker } from "./ui";

export function PartnerCard({ onSponsor }: { onSponsor: () => void }) {
  const partner = sponsors.gridPartner;
  return (
    <article className="flex min-h-[250px] flex-col justify-between gap-6 rounded-2xl border border-line bg-paper p-5">
      <p className={kicker}>Partner</p>
      <div>
        {partner?.logoUrl && <img src={partner.logoUrl} alt="" className="mb-3 size-8 rounded-lg" />}
        <h3 className="font-display text-[22px] font-medium leading-tight tracking-[-0.5px]">
          {partner?.name ?? "Your product here"}
        </h3>
        <p className="mt-1.5 max-w-[260px] text-[13px] leading-[1.6] text-muted">
          {partner?.tagline ?? "One pinned card, seen by people who are about to launch something."}
        </p>
      </div>
      {partner ? (
        <ButtonLink variant="secondary" size="sm" href={partner.url} target="_blank" rel="noopener sponsored" className="self-start">
          {partner.cta ?? "Visit site"} <Arrow />
        </ButtonLink>
      ) : (
        <Button variant="secondary" size="sm" onClick={onSponsor} className="self-start">
          See the slots <Arrow />
        </Button>
      )}
    </article>
  );
}

/** Fills whatever is left of the last row, so the grid always ends flush. */
export function SubmitCard({ cards, onSubmit }: { cards: number; onSubmit: () => void }) {
  const left = (3 - (cards % 3)) % 3;
  return (
    <article
      className={cn("flex min-h-[250px] flex-col justify-between gap-6 rounded-2xl border border-dashed border-key-line p-5", {
        "sm:hidden": cards % 2 === 0,
        "lg:hidden": left === 0,
        "lg:flex": left > 0,
        "lg:col-span-2": left === 2,
      })}
    >
      <p className={kicker}>Get listed</p>
      <div>
        <h3 className="font-display text-[22px] font-medium leading-tight tracking-[-0.5px]">Yours goes here</h3>
        <p className="mt-1.5 max-w-[340px] text-[13px] leading-[1.6] text-muted">
          Post your film on X, send the link, and it joins the gallery with your name on it.
        </p>
      </div>
      <Button size="sm" onClick={onSubmit} className="self-start">
        Submit your video <Arrow />
      </Button>
    </article>
  );
}
