import { Check, Copy } from "lucide-react";
import { site } from "../data";
import { useCopy } from "../lib/hooks";
import { cn } from "../lib/utils";
import { focusRing, Swap } from "./Button";
import { ExternalLink, gutter, h2 } from "./ui";

function Knob({ text, label }: { text: string; label: string }) {
  const { copied, copy } = useCopy(text);
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={copy}
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-full bg-brand text-white shadow-solid",
        "transition-[transform,background-color,box-shadow] duration-150 ease-out hover:bg-brand-hover active:scale-[0.94] active:shadow-solid-pressed motion-reduce:active:scale-100",
        focusRing,
      )}
    >
      <Swap
        on={copied}
        from={<Copy aria-hidden className="size-[18px]" />}
        to={<Check aria-hidden className="size-[18px]" strokeWidth={2.5} />}
      />
      <span role="status" className="sr-only">
        {copied ? "Copied to clipboard" : ""}
      </span>
    </button>
  );
}

const stage = "grid min-h-[200px] place-items-center rounded-[20px] bg-tile px-4 py-10 sm:min-h-[240px]";
const command = "min-w-0 grow break-words font-mono text-[13px] leading-[1.5] tracking-[-0.02em]";

export function Steps() {
  return (
    <section data-intro="fade" id="make" aria-labelledby="make-title" className={cn("pb-16", gutter)}>
      <h2 id="make-title" className={h2}>
        Make yours in 2 steps
      </h2>
      <ol className="mt-5 grid gap-x-4 gap-y-8 lg:grid-cols-2">
        <li>
          <div className={stage}>
            <div className="flex w-full max-w-[500px] items-center gap-2.5 rounded-[26px] bg-ink p-2 text-paper shadow-device">
              <p className={cn(command, "flex min-h-11 items-center rounded-[18px] bg-stage px-4 py-2 shadow-well")}>
                <span>
                  <span className="text-brand">$</span> {site.install}
                </span>
              </p>
              <Knob text={site.install} label="Copy the install command" />
            </div>
          </div>
          <h3 className="mt-3 px-0.5 text-[15px] font-semibold tracking-[-0.02em]">1. Install the skill</h3>
          <p className="mt-0.5 px-0.5 text-[14px] text-muted">Run it once in your project.</p>
        </li>
        <li>
          <div className={stage}>
            <div className="flex w-full max-w-[500px] items-center gap-2.5 rounded-[26px] bg-paper p-2 pl-5 shadow-plate">
              <p className={command}>{site.prompt}</p>
              <Knob text={site.prompt} label="Copy the prompt" />
            </div>
          </div>
          <h3 className="mt-3 px-0.5 text-[15px] font-semibold tracking-[-0.02em]">2. Give your agent a link</h3>
          <p className="mt-0.5 px-0.5 text-[14px] text-muted">
            You get a 7-second film. Post it and tag{" "}
            <ExternalLink href={site.x} className="font-medium text-ink">
              @{site.xHandle}
            </ExternalLink>
            , and mention that the opening flashes.
          </p>
        </li>
      </ol>
    </section>
  );
}
