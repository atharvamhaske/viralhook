import { Check } from "lucide-react";
import { sponsorship } from "../data";
import { ButtonLink } from "./Button";
import { TierBadge } from "./TierBadge";
import { Dialog } from "./ui";

export function SponsorModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { contact, stats, statsNote, tiers } = sponsorship;
  const mail = (subject: string) => `mailto:${contact.email}?subject=${encodeURIComponent(subject)}`;
  return (
    <Dialog open={open} onClose={onClose} label="Sponsor viralhook" className="max-w-[1080px]">
      <div className="max-h-[calc(100dvh-26px)] overflow-y-auto p-6 sm:p-10">
        <h2 className="pr-8 text-[32px] font-semibold leading-[1.1] tracking-[-0.035em] sm:text-[42px]">
          Sponsor viralhook
        </h2>
        <p className="mt-3 max-w-[520px] text-[17px] leading-[1.6] text-muted">
          Get your product in front of builders and founders the week they launch.
        </p>
        <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-5">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse">
              <dt className="text-[15px] text-muted">{s.label}</dt>
              <dd className="text-[32px] font-semibold leading-[1.2] tabular-nums tracking-[-0.03em]">{s.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-[13px] text-faint">{statsNote}</p>
        <ul className="mt-8 grid gap-3 md:grid-cols-3">
          {tiers.map((tier, i) => (
            <li key={tier.id} className="flex flex-col rounded-[20px] bg-paper p-6 shadow-outline">
              <TierBadge tier={tier.id} />
              <h3 className="mt-4 text-[22px] font-semibold tracking-[-0.03em]">{tier.name}</h3>
              <p className="mt-0.5 text-[15px] text-muted">{tier.price ?? "Ask for price"}</p>
              <ul className="mb-7 mt-5 grid gap-2.5 text-[15px] leading-[1.45]">
                {tier.perks.map((perk) => (
                  <li key={perk} className="flex gap-2.5">
                    <Check aria-hidden className="mt-[3px] size-4 shrink-0 text-faint" />
                    {perk}
                  </li>
                ))}
              </ul>
              <ButtonLink
                variant={i === 0 ? "primary" : "secondary"}
                size="sm"
                href={mail(`${tier.name} sponsor for viralhook`)}
                className="mt-auto h-10"
              >
                Sponsor as {tier.name}
              </ButtonLink>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <p className="text-[15px] text-muted">Questions, or something custom?</p>
          <div className="flex gap-2.5">
            <ButtonLink
              variant="secondary"
              size="sm"
              href={`https://x.com/${contact.xHandle}`}
              target="_blank"
              rel="noopener"
            >
              DM on X
            </ButtonLink>
            <ButtonLink variant="secondary" size="sm" href={mail("Sponsoring viralhook")}>
              Email
            </ButtonLink>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
