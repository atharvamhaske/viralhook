import { X } from "lucide-react";
import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/utils";
import { focusRing } from "./Button";

export const kicker = "text-[10px] uppercase tracking-[0.08em] text-muted";
export const h2 = "font-display text-[27px] font-medium leading-[1.2] tracking-[-0.8px] sm:text-[34px]";
export const gutter = "px-5 sm:px-11";
export const textLink = cn(
  "rounded-sm transition-colors duration-150 hover:text-accent-dark hover:underline hover:underline-offset-4",
  focusRing,
);
export const iconButton = cn(
  "inline-grid size-8 shrink-0 place-items-center rounded-md text-faint transition-[transform,color,background-color] duration-150 ease-out",
  "hover:bg-key hover:text-ink active:scale-[0.94] disabled:pointer-events-none disabled:opacity-40 motion-reduce:active:scale-100",
  focusRing,
);

export function ExternalLink({ className, rel, ...props }: ComponentProps<"a">) {
  return <a target="_blank" rel={cn("noopener", rel)} className={cn(textLink, className)} {...props} />;
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-mono font-medium tracking-[-0.05em]", className)}>
      viralh<span className="text-accent">o</span>ok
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
        "m-auto max-h-[calc(100dvh-24px)] w-[calc(100vw-24px)] max-w-[520px] overflow-hidden rounded-xl border border-line bg-paper p-0 text-ink",
        "scale-[0.97] opacity-0 transition-[opacity,transform,display,overlay] duration-150 ease-out [transition-behavior:allow-discrete]",
        "open:scale-100 open:opacity-100 open:duration-200 starting:open:scale-[0.97] starting:open:opacity-0",
        "backdrop:bg-ink/50 backdrop:opacity-0 backdrop:transition-[opacity,display,overlay] backdrop:duration-150 backdrop:[transition-behavior:allow-discrete]",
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
