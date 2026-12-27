import { site } from "../data";
import { focusRing, CopyButton } from "./Button";
import { cn } from "../lib/utils";
import { ExternalLink, gutter, textLink, Wordmark } from "./ui";

export function Navbar({ onSubmit, onSponsor }: { onSubmit: () => void; onSponsor: () => void }) {
  return (
    <header className={cn("sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-canvas/90 backdrop-blur-sm", gutter)}>
      <a href="/" className={cn("flex items-center gap-2 rounded-sm", focusRing)}>
        <Wordmark className="text-[17px]" />
        <span className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-faint">MIT</span>
      </a>
      <nav aria-label="Main" className="flex items-center gap-5 text-[13px] text-muted">
        <button type="button" onClick={onSubmit} className={cn(textLink, "hidden sm:block")}>
          Submit video
        </button>
        <button type="button" onClick={onSponsor} className={cn(textLink, "hidden sm:block")}>
          Sponsor
        </button>
        <ExternalLink href={site.repo} className="hidden min-[420px]:block">
          GitHub
        </ExternalLink>
        <CopyButton size="sm" text={site.install} label="Install skill" />
      </nav>
    </header>
  );
}
