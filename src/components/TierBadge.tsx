import { Gem, Medal, Star } from "lucide-react";
import type { TierId } from "../data";
import { cn } from "../lib/utils";

const looks = {
  diamond: { Icon: Gem, className: "bg-brand text-white shadow-solid" },
  gold: { Icon: Star, className: "bg-ink text-paper shadow-dark" },
  silver: { Icon: Medal, className: "bg-paper text-ink shadow-outline" },
};

export function TierBadge({ tier }: { tier: TierId }) {
  const { Icon, className } = looks[tier];
  return (
    <span aria-hidden className={cn("grid size-11 shrink-0 place-items-center rounded-[13px]", className)}>
      <Icon className="size-5" />
    </span>
  );
}
