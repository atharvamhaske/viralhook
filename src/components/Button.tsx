import { cva, type VariantProps } from "class-variance-authority";
import { ArrowRight, Check, Copy } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { useCopy } from "../lib/hooks";
import { cn } from "../lib/utils";

export const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export const buttonVariants = cva(
  [
    "group inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] text-[14px] font-medium",
    "transition-[transform,background-color,box-shadow] duration-150 ease-out hover:-translate-y-px active:translate-y-0 active:scale-[0.97]",
    "motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100",
    focusRing,
  ],
  {
    variants: {
      variant: {
        primary: "bg-brand text-white shadow-solid hover:bg-brand-hover active:shadow-solid-pressed",
        dark: "bg-ink text-paper shadow-dark hover:bg-ink-hover active:shadow-[inset_0_1.5px_2px_#000000,0_0_0_0.5px_#000000]",
        secondary: "bg-paper text-ink shadow-outline hover:bg-paper-hover active:shadow-outline-pressed",
      },
      size: {
        sm: "h-8 px-2.5",
        lg: "h-9 px-3",
        xl: "h-11 rounded-[13px] px-4 text-[15px] font-semibold",
      },
    },
    defaultVariants: { variant: "primary", size: "lg" },
  },
);

type Variants = VariantProps<typeof buttonVariants>;

export function Button({ variant, size, className, ...props }: ComponentProps<"button"> & Variants) {
  return <button type="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export function ButtonLink({ variant, size, className, ...props }: ComponentProps<"a"> & Variants) {
  return <a className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export function Arrow() {
  return (
    <ArrowRight
      aria-hidden
      className="size-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none"
    />
  );
}

/** Two stacked states that cross-fade in place, so the button never changes width. */
export function Swap({ on, from, to, className }: { on: boolean; from: ReactNode; to: ReactNode; className?: string }) {
  const layer =
    "col-start-1 row-start-1 inline-flex items-center gap-1.5 transition-[opacity,filter,transform] duration-150 ease-out motion-reduce:transition-opacity";
  const hidden = "scale-95 opacity-0 blur-[2px] motion-reduce:scale-100 motion-reduce:blur-none";
  return (
    <span className={cn("inline-grid items-center justify-items-center", className)}>
      <span aria-hidden={on} className={cn(layer, { [hidden]: on })}>
        {from}
      </span>
      <span aria-hidden={!on} className={cn(layer, { [hidden]: !on })}>
        {to}
      </span>
    </span>
  );
}

export function CopyButton({
  text,
  label,
  children,
  ...props
}: Omit<ComponentProps<typeof Button>, "onClick"> & { text: string; label?: string }) {
  const { copied, copy } = useCopy(text);
  return (
    <Button onClick={copy} {...props}>
      {children}
      <Swap
        on={copied}
        from={
          <>
            <Copy aria-hidden className="size-3.5" />
            {label}
          </>
        }
        to={
          <>
            <Check aria-hidden className="size-3.5" />
            {label && "Copied"}
          </>
        }
      />
      <span role="status" className="sr-only">
        {copied ? "Copied to clipboard" : ""}
      </span>
    </Button>
  );
}
