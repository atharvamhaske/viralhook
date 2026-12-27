import { X } from "lucide-react";
import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/utils";
import { focusRing } from "./Button";

/** A label that pops up above a control on hover or keyboard focus. Set the text with `data-tip`. */
export const tip = cn(
  "relative after:pointer-events-none after:absolute after:bottom-[calc(100%+8px)] after:left-1/2 after:z-10 after:origin-bottom after:-translate-x-1/2 after:scale-90",
  "after:whitespace-nowrap after:rounded-[8px] after:bg-ink after:px-2 after:py-1 after:text-[12px] after:font-medium after:leading-[1.3] after:text-paper after:opacity-0 after:shadow-dark after:content-[attr(data-tip)]",
  "after:transition-[opacity,transform] after:duration-150 after:ease-out hover:after:scale-100 hover:after:opacity-100 focus-visible:after:scale-100 focus-visible:after:opacity-100 motion-reduce:after:transition-none",
);

export const h2 = "text-[22px] font-semibold leading-tight tracking-[-0.025em]";
export const gutter = "px-4 sm:px-6";
export const textLink = cn("rounded-sm transition-colors duration-150 hover:text-ink", focusRing);
export const iconButton = cn(
  "inline-grid size-8 shrink-0 place-items-center rounded-full text-faint transition-[transform,color,background-color] duration-150 ease-out",
  "hover:bg-tile hover:text-ink active:scale-[0.94] disabled:pointer-events-none disabled:opacity-40 motion-reduce:active:scale-100",
  focusRing,
);

/** A small round control that sits on top of a film. */
export const filmButton = cn(
  "grid size-8 place-items-center rounded-full bg-paper text-ink shadow-outline transition-[transform,background-color] duration-150 ease-out",
  "hover:bg-tile active:scale-[0.94] motion-reduce:active:scale-100",
  focusRing,
);

export function ExternalLink({ className, rel, ...props }: ComponentProps<"a">) {
  return <a target="_blank" rel={cn("noopener", rel)} className={cn(textLink, className)} {...props} />;
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-[0.36em] font-semibold tracking-[-0.04em]", className)}>
      <svg aria-hidden viewBox="60 60 880 880" className="size-[1.45em]">
        <path
          className="fill-brand stroke-brand"
          strokeWidth="70"
          strokeLinejoin="round"
          d="M500.0 110.0L630.2 229.7L804.9 256.8L792.5 433.2L880.2 586.8L734.5 687.0L669.2 851.4L500.0 800.0L330.8 851.4L265.5 687.0L119.8 586.8L207.5 433.2L195.1 256.8L369.8 229.7Z"
        />
        <path
          className="fill-white stroke-white"
          strokeWidth="40"
          strokeLinejoin="round"
          d="M405 365L650 500L405 635Z"
        />
      </svg>
      viralhook
    </span>
  );
}

export function Dialog({
  open,
  onClose,
  label,
  className,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);
  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      onPointerDown={(e) => {
        pressedBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => pressedBackdrop.current && e.target === e.currentTarget && e.currentTarget.close()}
      className={cn(
        "m-auto max-h-[calc(100dvh-24px)] w-[calc(100vw-24px)] max-w-[520px] overflow-hidden rounded-[20px] bg-canvas shadow-sheet p-0 text-ink",
        "scale-[0.97] opacity-0 transition-[opacity,transform,display,overlay] duration-150 ease-out [transition-behavior:allow-discrete]",
        "open:scale-100 open:opacity-100 open:duration-200 starting:open:scale-[0.97] starting:open:opacity-0",
        "backdrop:bg-canvas/80 backdrop:backdrop-blur-md backdrop:opacity-0 backdrop:transition-[opacity,display,overlay] backdrop:duration-150 backdrop:[transition-behavior:allow-discrete]",
        "open:backdrop:opacity-100 starting:open:backdrop:opacity-0",
        "motion-reduce:scale-100 motion-reduce:starting:open:scale-100",
        className,
      )}
    >
      <button
        type="button"
        aria-label="Close"
        onClick={() => ref.current?.close()}
        className={cn(iconButton, "absolute right-3 top-3 z-10")}
      >
        <X aria-hidden className="size-4" />
      </button>
      {children}
    </dialog>
  );
}
