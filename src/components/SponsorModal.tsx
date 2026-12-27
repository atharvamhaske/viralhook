import { Check } from "lucide-react";
import { sponsorship } from "../data";
import { cn } from "../lib/utils";
import { Arrow, ButtonLink } from "./Button";
import { Dialog } from "./ui";

export function SponsorModal({ open, site, onClose }: { open: boolean; site?: string; onClose: () => void }) {
  const { contact, stats, statsNote, tiers } = sponsorship;
  const dm = (text: string) =>
    `https://x.com/messages/compose?recipient_id=${contact.xUserId}&text=${encodeURIComponent(text)}`;
  return (
    <Dialog open={open} onClose={onClose} label="Sponsor viralhook" className="max-w-[1080px]">
      <div className="max-h-[calc(100dvh-26px)] overflow-y-auto p-5 sm:p-10">
        <h2 className="pr-8 text-[32px] font-semibold leading-[1.1] tracking-[-0.035em] sm:text-[42px]">
          Put your launch <span className="text-brand">first on the wall</span>
        </h2>
        <p className="mt-3 max-w-[560px] text-[17px] leading-[1.6] text-muted">
          Builders come here the week they ship. Sponsors lead the wall, sit on this page and are named in the GitHub
          README.
        </p>
        <dl className="mt-7 grid gap-2.5 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse rounded-[16px] bg-tile px-5 py-4 shadow-track">
              <dt className="text-[14px] text-muted">{s.label}</dt>
              <dd className="text-[30px] font-semibold leading-[1.2] tabular-nums tracking-[-0.03em]">{s.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-[13px] text-faint">{statsNote}</p>
        <ul className="mt-7 grid gap-3 md:grid-cols-3">
          {tiers.map((tier, i) => {
            const top = i === 0;
            return (
              <li
                key={tier.id}
                className={cn("relative flex flex-col rounded-[22px] p-6", {
                  "bg-ink text-paper shadow-device": top,
                  "bg-paper shadow-outline": !top,
                })}
              >
                {top && (
                  <span className="absolute right-5 top-5 rounded-full bg-brand px-2.5 py-1 text-[12px] font-semibold text-white shadow-solid">
                    Most seen
                  </span>
                )}
                <h3 className="text-[15px] font-semibold uppercase tracking-[0.1em]">{tier.name}</h3>
                <p className="mt-3 text-[30px] font-semibold leading-[1.1] tracking-[-0.035em]">{tier.headline}</p>
                <p className={cn("mt-1.5 text-[15px]", top ? "text-paper/65" : "text-muted")}>
                  {tier.price ?? "Price on request"}
                </p>
                <ul className="mb-7 mt-6 grid gap-3 text-[16px] leading-[1.4]">
                  {tier.perks.map((perk) => (
                    <li key={perk} className="flex gap-3">
                      <span
                        aria-hidden
                        className={cn("mt-px grid size-5 shrink-0 place-items-center rounded-full", {
                          "bg-brand text-white shadow-solid": top,
                          "bg-ink text-paper shadow-dark": !top,
                        })}
                      >
                        <Check className="size-3" strokeWidth={3.5} />
                      </span>
                      {perk}
                    </li>
                  ))}
                </ul>
                <ButtonLink
                  variant={top ? "primary" : "secondary"}
                  size="xl"
                  href={dm(`Hi, I want the ${tier.name} sponsor slot on viralhook${site ? ` for ${site}` : ""}.`)}
                  target="_blank"
                  rel="noopener"
                  className="mt-auto w-full"
                >
                  DM on X for {tier.name}
                  <Arrow />
                </ButtonLink>
              </li>
            );
          })}
        </ul>
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <p className="text-[15px] text-muted">Want something custom? Ask.</p>
          <div className="flex gap-2.5">
            <ButtonLink
              variant="secondary"
              href={dm("Hi, a question about sponsoring viralhook.")}
              target="_blank"
              rel="noopener"
            >
              DM @{contact.xHandle}
            </ButtonLink>
            <ButtonLink
              variant="secondary"
              href={`mailto:${contact.email}?subject=${encodeURIComponent("Sponsoring viralhook")}`}
            >
              Email
            </ButtonLink>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
