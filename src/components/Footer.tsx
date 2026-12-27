import type { ReactNode } from "react";
import { site, sponsorship } from "../data";
import { cn } from "../lib/utils";
import { focusRing } from "./Button";
import { gutter, textLink, tip, Wordmark } from "./ui";

const link = cn(textLink, "text-[15px] font-medium text-ink/70");
const social = cn(
  tip,
  "grid size-8 place-items-center rounded-full bg-paper text-ink shadow-outline transition-[transform,background-color,box-shadow] duration-150 ease-out",
  "hover:bg-paper-hover active:scale-[0.94] active:shadow-outline-pressed motion-reduce:active:scale-100",
  focusRing,
);

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="text-[16px] font-semibold tracking-[-0.02em]">{title}</h3>
      <ul className="mt-3.5 grid justify-items-start gap-2.5">{children}</ul>
    </div>
  );
}

function Item({ href, children }: { href: string; children: ReactNode }) {
  const outside = href.startsWith("http");
  return (
    <li>
      <a href={href} target={outside ? "_blank" : undefined} rel={outside ? "noopener" : undefined} className={link}>
        {children}
      </a>
    </li>
  );
}

/** `onSubmit` and `onSponsor` are left out on the legal pages, where those links go back to the wall. */
export function Footer({ onSubmit, onSponsor }: { onSubmit?: () => void; onSponsor?: () => void }) {
  return (
    <footer data-intro="fade" className={cn("overflow-hidden pt-4", gutter)}>
      <div className="rounded-[24px] bg-tile p-6 shadow-track sm:p-10">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-[minmax(0,1.5fr)_repeat(4,minmax(0,1fr))]">
          <div className="col-span-2 md:col-span-1">
            <a href="/" className={cn("rounded-md", focusRing)}>
              <Wordmark className="text-[19px]" />
            </a>
            <p className="mt-2 max-w-[280px] text-[15px] leading-[1.5] text-ink/70">
              7-second launch films made with one free, open-source agent skill.
            </p>
            <div className="mt-4 flex gap-2">
              <a
                href={site.x}
                target="_blank"
                rel="noopener me"
                aria-label={`@${site.xHandle} on X`}
                data-tip={`@${site.xHandle}`}
                className={social}
              >
                <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="size-4">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href={site.repo}
                target="_blank"
                rel="noopener"
                aria-label="viral-hook-launch on GitHub"
                data-tip="GitHub"
                className={social}
              >
                <svg aria-hidden viewBox="0 0 16 16" fill="currentColor" className="size-4">
                  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
                </svg>
              </a>
            </div>
          </div>
          <Column title="Wall">
            {onSubmit ? (
              <li>
                <button type="button" onClick={onSubmit} className={link}>
                  Submit a video
                </button>
              </li>
            ) : (
              <Item href="/">Films</Item>
            )}
            {onSponsor ? (
              <li>
                <button type="button" onClick={onSponsor} className={link}>
                  Become a sponsor
                </button>
              </li>
            ) : (
              <Item href="/#sponsors-title">Sponsors</Item>
            )}
            <Item href="/#make">Make yours</Item>
          </Column>
          <Column title="Skill">
            <Item href={site.repo}>GitHub</Item>
            <Item href={`${site.repo}#readme`}>How it works</Item>
            <Item href={`${site.repo}/blob/main/LICENSE`}>MIT licence</Item>
          </Column>
          <Column title="Sponsors">
            {sponsorship.sponsors.map((s) => (
              <Item key={s.name} href={s.url}>
                {s.name}
              </Item>
            ))}
          </Column>
          <Column title="Legal">
            <Item href="/terms.html">Terms of service</Item>
            <Item href="/privacy.html">Privacy policy</Item>
            <Item href="/sitemap.xml">Sitemap</Item>
            <Item href="/robots.txt">robots.txt</Item>
            <Item href="/llms.txt">llms.txt</Item>
          </Column>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <p className="text-[14px] text-ink/70">Films belong to their makers. Each card links to the original post.</p>
          <a
            href={site.x}
            target="_blank"
            rel="noopener me"
            className={cn(
              "flex items-center gap-2 rounded-full bg-paper py-1 pl-1 pr-3.5 text-[14px] shadow-outline transition-[transform,background-color,box-shadow] duration-150 ease-out",
              "hover:bg-paper-hover active:scale-[0.97] active:shadow-outline-pressed motion-reduce:active:scale-100",
              focusRing,
            )}
          >
            <img
              src={`/avatars/${site.xHandle}.jpg`}
              alt=""
              width={28}
              height={28}
              className="size-7 rounded-full object-cover"
            />
            <span className="text-muted">Made by</span>
            <span className="font-semibold">@{site.xHandle}</span>
            <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="size-3.5">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>
        </div>
      </div>
      <div aria-hidden className="mt-4 select-none [container-type:inline-size]">
        <p className="-mb-[5.5cqw] text-center text-[23.5cqw] font-semibold leading-[0.9] tracking-[-0.055em] text-tile [-webkit-text-stroke:1px_#0000001f] [text-shadow:0_2px_0_#ffffff,0_-1px_0_#0000000f]">
          viral
          <span className="text-brand [-webkit-text-stroke:1px_#C2410C] [text-shadow:0_2px_0_#ffffff59]">hook</span>
        </p>
      </div>
    </footer>
  );
}
