import { site } from "../data";
import { cn } from "../lib/utils";
import { ExternalLink, gutter, textLink, Wordmark } from "./ui";

export function Footer({ onSubmit, onSponsor }: { onSubmit: () => void; onSponsor: () => void }) {
  return (
    <footer
      data-intro="fade"
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-8 gap-y-4 pb-8 pt-2 text-[14px] text-muted",
        gutter,
      )}
    >
      <p className="flex items-center gap-2.5">
        <Wordmark className="text-[17px] text-ink" />
        Free and open source
      </p>
      <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 font-medium">
        <button type="button" onClick={onSubmit} className={textLink}>
          Submit
        </button>
        <button type="button" onClick={onSponsor} className={textLink}>
          Sponsor
        </button>
        <ExternalLink href={site.repo}>GitHub</ExternalLink>
        <ExternalLink href={site.x}>X</ExternalLink>
        <ExternalLink href={`${site.repo}/blob/main/LICENSE`}>MIT licence</ExternalLink>
      </nav>
    </footer>
  );
}
