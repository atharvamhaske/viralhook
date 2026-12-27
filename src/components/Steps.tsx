import { site } from "../data";
import { cn } from "../lib/utils";
import { CopyButton } from "./Button";
import { ExternalLink, gutter, h2, textLink } from "./ui";

const command = "min-w-0 truncate rounded-lg bg-key px-3 py-2.5 font-mono text-[12px] text-key-ink";

export function Steps({ onSubmit }: { onSubmit: () => void }) {
  return (
    <section id="make" className={cn("border-t border-line py-10 sm:py-[60px]", gutter)}>
      <h2 className={h2}>Make yours in 2 steps</h2>
      <ol className="mt-8 grid gap-8 lg:grid-cols-3 lg:gap-0 lg:divide-x lg:divide-line">
        <li className="min-w-0 lg:pr-8">
          <h3 className="text-[15px] font-medium">1. Install</h3>
          <p className="mt-1.5 text-[14px] leading-[1.7] text-muted">Add the skill to your coding agent.</p>
          <p className={cn(command, "mt-4")}>{site.install}</p>
          <CopyButton variant="secondary" size="sm" text={site.install} label="Copy command" className="mt-3" />
        </li>
        <li className="min-w-0 lg:px-8">
          <h3 className="text-[15px] font-medium">2. Prompt</h3>
          <p className="mt-1.5 text-[14px] leading-[1.7] text-muted">Give it your link. You get hook.mp4 back.</p>
          <p className={cn(command, "mt-4")}>{site.prompt}</p>
          <CopyButton variant="secondary" size="sm" text={site.prompt} label="Copy prompt" className="mt-3" />
        </li>
        <li className="min-w-0 lg:pl-8">
          <h3 className="text-[15px] font-medium">Then get featured</h3>
          <p className="mt-1.5 text-[14px] leading-[1.7] text-muted">
            Post it on X and tag{" "}
            <ExternalLink href={site.x} className="text-ink underline underline-offset-4">
              @{site.xHandle}
            </ExternalLink>
            , or{" "}
            <button type="button" onClick={onSubmit} className={cn(textLink, "text-ink underline underline-offset-4")}>
              submit it here
            </button>
            . Mention that the opening flashes, since that can harm people sensitive to it.
          </p>
        </li>
      </ol>
    </section>
  );
}
