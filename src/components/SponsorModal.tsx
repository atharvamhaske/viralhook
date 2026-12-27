import { sponsors } from "../data";
import { ButtonLink } from "./Button";
import { Dialog, kicker } from "./ui";

export function SponsorModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { contact, slots, stats, statsNote } = sponsors;
  return (
    <Dialog open={open} onClose={onClose} label="Sponsor this gallery">
      <div className="max-h-[calc(100dvh-26px)] overflow-y-auto p-6 sm:p-8">
        <p className={kicker}>Sponsor</p>
        <h2 className="mt-3 font-display text-[28px] font-medium leading-[1.15] tracking-[-0.8px]">
          Reach people the week they launch
        </h2>
        <p className="mt-3 text-[14px] leading-[1.7] text-muted">
          Visitors here are builders, founders and dev-tool makers preparing a launch on X. There are two slots, both clearly
          marked.
        </p>
        <dl className="mt-6 grid grid-cols-3 gap-4 border-y border-line py-4">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse justify-end">
              <dt className="mt-0.5 text-[12px] leading-[1.4] text-faint">{s.label}</dt>
              <dd className="font-mono text-[20px] tabular-nums tracking-[-0.04em]">{s.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-[11px] text-faint">{statsNote}</p>
        <ul className="mt-5 divide-y divide-line border-b border-line">
          {slots.map((slot) => (
            <li key={slot.name} className="flex items-start justify-between gap-6 py-3.5">
              <div>
                <h3 className="text-[14px] font-medium">{slot.name}</h3>
                <p className="mt-0.5 text-[13px] leading-[1.5] text-muted">{slot.detail}</p>
              </div>
              <span className="shrink-0 text-[13px] text-muted">{slot.price ?? "Ask for price"}</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
          <ButtonLink href={`https://x.com/${contact.xHandle}`} target="_blank" rel="noopener">
            DM on X
          </ButtonLink>
          <ButtonLink variant="secondary" href={`mailto:${contact.email}?subject=${encodeURIComponent("Sponsoring viralhook")}`}>
            Email to sponsor
          </ButtonLink>
        </div>
      </div>
    </Dialog>
  );
}
