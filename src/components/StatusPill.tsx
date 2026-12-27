import { useLayoutEffect, useRef } from "react";
import type { Status } from "../lib/api";
import { cn } from "../lib/utils";

const statusPill: Record<Status, { label: string; className: string }> = {
  pending: { label: "In review", className: "bg-tile text-ink/70 shadow-track" },
  approved: { label: "Approved", className: "bg-brand text-white shadow-solid" },
  rejected: { label: "Not added", className: "bg-ink text-paper shadow-dark" },
};

/** Every status shares one width, so a change recolours the pill and fades the new label in without moving its row. */
export function Pill({ status }: { status: Status }) {
  const pill = statusPill[status];
  return (
    <span
      className={cn(
        "inline-grid min-w-[81px] shrink-0 justify-items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-semibold leading-none",
        "transition-[background-color,color,box-shadow] duration-200 ease-out motion-reduce:transition-none",
        pill.className,
      )}
    >
      <span
        key={status}
        className="transition-[opacity,transform] duration-200 ease-out starting:scale-95 starting:opacity-0 motion-reduce:transition-opacity motion-reduce:starting:scale-100"
      >
        {pill.label}
      </span>
    </span>
  );
}

/**
 * Glides the children of a list to their new places when one is added or removed above them.
 * Pass a `scene` that changes when the whole list is swapped, so a swap does not glide.
 */
export function useGlide<T extends HTMLElement>(scene?: unknown) {
  const ref = useRef<T>(null);
  const seen = useRef({ scene, width: 0, tops: new Map<Element, number>() });
  useLayoutEffect(() => {
    const list = ref.current;
    if (!list) return;
    const still =
      seen.current.scene !== scene ||
      seen.current.width !== list.offsetWidth ||
      matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tops = new Map<Element, number>();
    for (const child of list.children) {
      const top = (child as HTMLElement).offsetTop;
      const before = seen.current.tops.get(child);
      if (!still && before !== undefined && before !== top)
        child.animate([{ transform: `translateY(${before - top}px)` }, { transform: "none" }], {
          duration: 220,
          easing: "cubic-bezier(0.23, 1, 0.32, 1)",
        });
      tops.set(child, top);
    }
    seen.current = { scene, width: list.offsetWidth, tops };
  });
  return ref;
}
