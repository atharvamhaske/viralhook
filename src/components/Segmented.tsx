import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../lib/utils";
import { focusRing } from "./Button";

/** A recessed track of choices with one raised thumb that slides to the chosen one. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  render,
  fill,
  className,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  render?: (option: T) => ReactNode;
  /** On small screens, spread the choices across the full width on one row. */
  fill?: boolean;
  className?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState({ x: 0, y: 0, width: 0, height: 0 });

  useLayoutEffect(() => {
    const measure = () => {
      const chosen = track.current?.querySelector<HTMLElement>("[aria-pressed=true]");
      if (chosen)
        setThumb({ x: chosen.offsetLeft, y: chosen.offsetTop, width: chosen.offsetWidth, height: chosen.offsetHeight });
    };
    measure();
    const observer = new ResizeObserver(measure);
    track.current?.querySelectorAll("button").forEach((b) => observer.observe(b));
    return () => observer.disconnect();
  }, [value]);

  return (
    <div className={cn("max-w-full rounded-[12px] bg-tile shadow-track", { "w-full sm:w-auto": fill }, className)}>
      <div
        ref={track}
        role="group"
        aria-label={label}
        className={cn("relative flex gap-0.5 p-[3px]", fill ? "sm:flex-wrap" : "flex-wrap")}
      >
        <span
          aria-hidden
          style={{ transform: `translate(${thumb.x}px, ${thumb.y}px)`, width: thumb.width, height: thumb.height }}
          className={cn("absolute left-0 top-0 rounded-[9px] bg-paper shadow-outline", {
            "transition-[transform,width,height] duration-200 ease-out motion-reduce:transition-none": thumb.width > 0,
          })}
        />
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
            className={cn(
              fill
                ? "h-8 flex-auto px-1 text-[13px] sm:h-7 max-[359px]:px-0 max-[359px]:text-[12px] sm:flex-none sm:px-3 sm:text-[14px]"
                : "h-7 px-3 text-[14px]",
              "relative shrink-0 whitespace-nowrap rounded-[9px] font-medium text-muted transition-colors duration-150 hover:text-ink aria-pressed:text-ink",
              focusRing,
              "focus-visible:-outline-offset-2",
            )}
          >
            {render?.(option) ?? option}
          </button>
        ))}
      </div>
    </div>
  );
}
