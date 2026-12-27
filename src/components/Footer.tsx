import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { site, sponsorship } from "../data";
import { cn } from "../lib/utils";
import { CopyButton } from "./Button";
import { StarButton } from "./StarButton";
import { ExternalLink, gutter, textLink, Wordmark } from "./ui";

const link = cn(textLink, "inline-flex items-center gap-1 text-[15px] text-ink/80");

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="text-[13px] font-medium text-faint">{title}</h3>
      <ul className="mt-3 grid justify-items-start gap-2.5">{children}</ul>
    </div>
  );
}

function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <li>
      <ExternalLink href={href} className={cn(link, "group")}>
        {children}
        <ArrowUpRight
          aria-hidden
          className="size-3.5 text-faint transition-transform duration-150 ease-out group-hover:-translate-y-px group-hover:translate-x-px motion-reduce:transition-none"
        />
      </ExternalLink>
    </li>
  );
}

export function Footer({ onSubmit, onSponsor }: { onSubmit: () => void; onSponsor: () => void }) {
  return (
    <footer data-intro="fade" className={cn("overflow-hidden pt-4", gutter)}>
      <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
        <div className="col-span-2 md:col-span-1">
          <Wordmark className="text-[22px]" />
          <p className="mt-2 max-w-[300px] text-[15px] leading-[1.5] text-muted">
            Launch films made with one free, open-source agent skill.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <CopyButton text={site.install} label="Copy install command" />
            <StarButton />
          </div>
        </div>
        <Column title="Wall">
          <li>
            <button type="button" onClick={onSubmit} className={link}>
              Submit a video
            </button>
          </li>
          <li>
            <button type="button" onClick={onSponsor} className={link}>
              Become a sponsor
            </button>
          </li>
        </Column>
        <Column title="Skill">
          <Out href={site.repo}>GitHub</Out>
          <Out href={`${site.repo}#readme`}>How it works</Out>
          <Out href={`${site.repo}/blob/main/LICENSE`}>MIT licence</Out>
        </Column>
        <Column title="Sponsors">
          {sponsorship.sponsors.map((s) => (
            <li key={s.name}>
              <a href={s.url} target="_blank" rel="noopener" className={cn(link, "gap-2")}>
                {s.logoUrl && <img src={s.logoUrl} alt="" className="size-4 object-contain" />}
                {s.name}
              </a>
            </li>
          ))}
        </Column>
      </div>
      <p className="mt-12 flex flex-wrap justify-between gap-x-6 gap-y-1 text-[13px] text-faint">
        <span>Films belong to their makers. Each card links to the original post.</span>
        <span>
          Made by{" "}
          <ExternalLink href={site.x} className="font-medium text-ink/80">
            @{site.xHandle}
          </ExternalLink>
        </span>
      </p>
      <div aria-hidden className="mt-4 select-none [container-type:inline-size]">
        <p className="-mb-[5.5cqw] text-center text-[23.5cqw] font-semibold leading-[0.9] tracking-[-0.055em] text-tile">
          viralh<span className="text-brand">o</span>ok
        </p>
      </div>
    </footer>
  );
}
