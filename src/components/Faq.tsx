import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../lib/utils";
import { focusRing } from "./Button";

/** Raised question cards that open in place. */
export function Faq({ items }: { items: { q: string; a: ReactNode }[] }) {
  return (
    <ul className="grid gap-2.5">
      {items.map((item) => (
        <li key={item.q}>
          <details className="group rounded-[16px] bg-paper shadow-card transition-shadow duration-150 hover:shadow-card-hover">
            <summary
              className={cn(
                "flex cursor-pointer list-none items-center justify-between gap-4 rounded-[16px] px-5 py-4 text-[17px] font-semibold tracking-[-0.02em] [&::-webkit-details-marker]:hidden",
                focusRing,
              )}
            >
              {item.q}
              <Plus
                aria-hidden
                className="size-[18px] shrink-0 text-muted transition-transform duration-200 ease-out group-open:rotate-45 motion-reduce:transition-none"
              />
            </summary>
            <p className="max-w-[640px] px-5 pb-5 text-[16px] leading-[1.6] text-muted">{item.a}</p>
          </details>
        </li>
      ))}
    </ul>
  );
}
