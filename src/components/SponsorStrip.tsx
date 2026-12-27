import { sponsors } from "../data";
import { cn } from "../lib/utils";
import { ExternalLink, gutter, textLink } from "./ui";

export function SponsorStrip({ onSponsor }: { onSponsor: () => void }) {
  const sponsor = sponsors.topSponsor;
  return (
    <aside
      aria-label="Sponsor"
      className={cn("flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-y border-line py-3.5 text-[13px] text-muted", gutter)}
    >
      {sponsor ? (
        <>
          <p className="flex flex-wrap items-center gap-x-2">
            Sponsored by
            {sponsor.logoUrl && <img src={sponsor.logoUrl} alt="" className="size-4 rounded" />}
            <ExternalLink href={sponsor.url} rel="sponsored" className="font-medium text-ink">
              {sponsor.name}
            </ExternalLink>
            <span>{sponsor.tagline}</span>
          </p>
          <button type="button" onClick={onSponsor} className={textLink}>
            Sponsor
          </button>
        </>
      ) : (
        <>
          <p>Sponsor slot open for launches and dev tools</p>
          <button type="button" onClick={onSponsor} className={cn(textLink, "font-medium text-ink")}>
            Sponsor this gallery
          </button>
        </>
      )}
    </aside>
  );
}
