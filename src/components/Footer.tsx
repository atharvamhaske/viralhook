import { site } from "../data";
import { cn } from "../lib/utils";
import { ExternalLink, gutter, textLink, Wordmark } from "./ui";

export function Footer({ onSubmit, onSponsor }: { onSubmit: () => void; onSponsor: () => void }) {
  return (
    <footer className="overflow-hidden border-t border-line">
      <div className={cn("flex flex-wrap justify-between gap-x-10 gap-y-6 pb-10 pt-10 text-[14px] text-muted", gutter)}>
        <p className="max-w-[340px] leading-[1.7]">
          Built a video with the skill?{" "}
          <button type="button" onClick={onSubmit} className={cn(textLink, "text-ink underline underline-offset-4")}>
            Submit your X post
          </button>{" "}
          to get listed.
        </p>
        <nav aria-label="Footer" className="flex flex-wrap items-start gap-x-6 gap-y-2">
          <ExternalLink href={site.repo}>GitHub</ExternalLink>
          <ExternalLink href={site.x}>X</ExternalLink>
          <button type="button" onClick={onSubmit} className={textLink}>
            Submit
          </button>
          <button type="button" onClick={onSponsor} className={textLink}>
            Sponsor
          </button>
          <ExternalLink href={`${site.repo}/blob/main/LICENSE`}>MIT licence</ExternalLink>
        </nav>
      </div>
      <Wordmark className="block select-none text-center text-[clamp(56px,17.5vw,208px)] leading-[1.05] tracking-[-0.08em]" />
    </footer>
  );
}
