import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "../lib/utils";
import { focusRing } from "./Button";

/** A dropdown that matches the raised fields. Opens upward so it is never clipped by the bottom of a sheet. */
export function Select<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  const show = () => {
    setActive(Math.max(0, options.indexOf(value)));
    setOpen(true);
  };
  const pick = (option: T) => {
    onChange(option);
    setOpen(false);
  };
  const onKey = (e: KeyboardEvent) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        show();
      }
      return;
    }
    const move = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (move) setActive((i) => (i + move + options.length) % options.length);
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(options.length - 1);
    else if (e.key === "Enter" || e.key === " ") pick(options[active]);
    else if (e.key === "Escape") {
      e.stopPropagation();
      setOpen(false);
    } else if (e.key === "Tab") return setOpen(false);
    else return;
    e.preventDefault();
  };

  return (
    <div ref={root} className="relative">
      <span id={`${id}-label`}>{label}</span>
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKey}
        className={cn(
          "mt-1.5 flex h-11 w-full items-center justify-between rounded-xl bg-paper px-3 text-left text-[16px] font-normal shadow-outline transition-[background-color,box-shadow] duration-150 hover:bg-paper-hover active:shadow-outline-pressed sm:text-[14px]",
          focusRing,
          "focus-visible:outline-offset-0",
        )}
      >
        {value}
        <ChevronDown
          aria-hidden
          className={cn("size-4 text-faint transition-transform duration-150 ease-out motion-reduce:transition-none", {
            "rotate-180": open,
          })}
        />
      </button>
      <ul
        id={`${id}-list`}
        role="listbox"
        aria-labelledby={`${id}-label`}
        className={cn(
          "absolute inset-x-0 bottom-[calc(100%-18px)] z-10 origin-bottom rounded-[14px] bg-paper p-1 font-normal shadow-sheet transition-[opacity,transform,visibility] duration-150 ease-out motion-reduce:transition-none",
          open ? "visible scale-100 opacity-100" : "invisible scale-[0.97] opacity-0",
        )}
      >
        {options.map((option, i) => (
          <li
            key={option}
            id={`${id}-${i}`}
            role="option"
            aria-selected={option === value}
            onPointerMove={() => setActive(i)}
            onClick={() => pick(option)}
            className={cn("flex h-9 cursor-default items-center justify-between rounded-[10px] px-2.5 text-[14px]", {
              "bg-tile": i === active,
            })}
          >
            {option}
            {option === value && <Check aria-hidden className="size-4 text-brand" strokeWidth={2.5} />}
          </li>
        ))}
      </ul>
    </div>
  );
}
