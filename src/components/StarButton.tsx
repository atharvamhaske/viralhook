import { Star } from "lucide-react";
import type { VariantProps } from "class-variance-authority";
import { site } from "../data";
import { useStars } from "../lib/hooks";
import { cn } from "../lib/utils";
import { buttonVariants } from "./Button";

type Props = VariantProps<typeof buttonVariants> & { label?: string; className?: string };

export function StarButton({ variant = "dark", size, label = "Star", className }: Props) {
  const stars = useStars(site.repo, site.stars);
  return (
    <a
      href={site.repo}
      target="_blank"
      rel="noopener"
      aria-label={`${label} on GitHub, ${stars} stars`}
      className={cn(buttonVariants({ variant, size }), "gap-0 overflow-hidden px-0", className)}
    >
      <span className={cn("flex items-center gap-1.5 pl-2.5 pr-2", { "pl-4 pr-3": size === "xl" })}>
        <Star
          aria-hidden
          className={cn(
            "size-3.5 fill-current transition-transform duration-200 ease-out group-hover:rotate-[72deg] group-hover:scale-110 motion-reduce:transition-none",
            { "text-brand": variant === "dark", "size-4": size === "xl" },
          )}
        />
        {label}
      </span>
      <span
        className={cn("flex h-full items-center px-2 tabular-nums", {
          "px-3": size === "xl",
          "bg-paper/10": variant === "dark",
          "bg-ink/10": variant !== "dark",
        })}
      >
        {stars.toLocaleString("en-US")}
      </span>
    </a>
  );
}
