import { Plus } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { cn } from "../lib/utils";
import { focusRing } from "./Button";

function Question({ q, a }: { q: string; a: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <li className="rounded-[16px] bg-paper shadow-card transition-shadow duration-200 ease-out hover:shadow-card-hover motion-reduce:transition-none">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          className={cn(
            "group flex w-full items-center justify-between gap-4 rounded-[16px] px-5 py-4 text-left text-[17px] font-semibold tracking-[-0.02em]",
            focusRing,
          )}
        >
          {q}
          <span
            aria-hidden
            className={cn(
              "-mr-1.5 grid size-7 shrink-0 place-items-center rounded-full text-muted transition-[transform,background-color,color] duration-150 ease-out",
              "group-hover:bg-tile group-hover:text-ink group-active:scale-[0.94] motion-reduce:transition-none motion-reduce:group-active:scale-100",
              { "bg-tile text-ink": open },
            )}
          >
            <Plus
              className={cn("size-[18px] transition-transform duration-200 ease-out motion-reduce:transition-none", {
                "rotate-45": open,
              })}
            />
          </span>
        </button>
      </h3>
      <div
        id={id}
        role="region"
        aria-label={q}
        className={cn(
          "grid transition-[grid-template-rows,visibility] ease-out motion-reduce:transition-none",
          open ? "grid-rows-[1fr] duration-[250ms]" : "invisible grid-rows-[0fr] duration-200",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <p
            className={cn(
              "max-w-[640px] px-5 pb-5 text-[16px] leading-[1.6] text-muted transition-[opacity,transform] ease-out motion-reduce:transition-none",
              open
                ? "duration-[250ms]"
                : "-translate-y-1 opacity-0 duration-150 motion-reduce:translate-y-0 motion-reduce:opacity-100",
            )}
          >
            {a}
          </p>
        </div>
      </div>
    </li>
  );
}

/** Raised question cards that open in place. */
export function Faq({ items }: { items: { q: string; a: ReactNode }[] }) {
  return (
    <ul className="grid gap-2.5">
      {items.map((item) => (
        <Question key={item.q} {...item} />
      ))}
    </ul>
  );
}
