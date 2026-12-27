import type { ReactNode } from "react";
import { site } from "../data";
import { cn } from "../lib/utils";
import { Arrow, Button, CopyButton } from "./Button";
import { StarButton } from "./StarButton";
import { ExternalLink, gutter } from "./ui";

function Step({
  n,
  title,
  text,
  label,
  children,
}: {
  n: number;
  title: string;
  text: string;
  label: string;
  children?: ReactNode;
}) {
  return (
    <li className="rounded-[12px] bg-paper p-4 shadow-card transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-card-hover motion-reduce:hover:translate-y-0 sm:p-5">
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="grid size-7 shrink-0 place-items-center rounded-[7px] bg-tile text-[13px] font-semibold tabular-nums text-ink shadow-track"
        >
          {n}
        </span>
        <h3 className="grow text-[17px] font-semibold tracking-[-0.02em]">{title}</h3>
        <CopyButton variant="secondary" size="sm" text={text} label="Copy" aria-label={label} />
      </div>
      <p className="mt-3.5 break-words rounded-[7px] bg-tile px-3.5 py-3 font-mono text-[13px] leading-[1.55] tracking-[-0.02em] shadow-track">
        {n === 1 && <span className="text-brand">$ </span>}
        {text}
      </p>
      {children && <p className="mt-3 text-[14px] leading-[1.5] text-muted">{children}</p>}
    </li>
  );
}

export function Steps({ onSponsor }: { onSponsor: () => void }) {
  return (
    <section data-intro="fade" id="make" aria-labelledby="make-title" className={cn("pb-20", gutter)}>
      <div className="grid items-center gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div>
          <h2 id="make-title" className="text-[clamp(34px,4vw,60px)] font-semibold leading-[1.02] tracking-[-0.045em]">
            Your link in.
            <br />
            <span className="text-brand">Your launch film out.</span>
          </h2>
          <p className="mt-4 max-w-[460px] text-[17px] leading-[1.5] text-muted">
            Install the skill once, then hand your agent a URL. It reads your brand and renders a 7-second film you can
            post the same day. Free and open source.
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <StarButton size="xl" label="Star on GitHub" />
            <Button variant="primary" size="xl" onClick={onSponsor}>
              Get a sponsor slot
              <Arrow />
            </Button>
          </div>
        </div>
        <ol className="grid w-full max-w-[560px] gap-4 justify-self-center lg:justify-self-end">
          <Step n={1} title="Install the skill" text={site.install} label="Copy the install command" />
          <Step n={2} title="Give your agent a link" text={site.prompt} label="Copy the prompt">
            Post the film, tag{" "}
            <ExternalLink href={site.x} className="font-medium text-ink">
              @{site.xHandle}
            </ExternalLink>{" "}
            and mention that the opening flashes.
          </Step>
        </ol>
      </div>
    </section>
  );
}
