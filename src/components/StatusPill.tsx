import type { Status } from "../lib/api";
import { cn } from "../lib/utils";

const statusPill: Record<Status, { label: string; className: string }> = {
  pending: { label: "In review", className: "bg-tile text-ink/70 shadow-track" },
  approved: { label: "Approved", className: "bg-brand text-white shadow-solid" },
  rejected: { label: "Not added", className: "bg-ink text-paper shadow-dark" },
};

export function Pill({ status }: { status: Status }) {
  const pill = statusPill[status];
  return (
    <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[12px] font-semibold leading-none", pill.className)}>
      {pill.label}
    </span>
  );
}
