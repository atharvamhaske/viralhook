import { Bookmark } from "lucide-react";
import { cn } from "../lib/utils";
import { iconButton } from "./ui";

export function SaveButton({
  product,
  saved,
  onToggle,
  className,
}: {
  product: string;
  saved: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Save ${product}`}
      title={saved ? "Saved" : "Save"}
      onClick={onToggle}
      className={cn(iconButton, "aria-pressed:text-ink", className)}
    >
      <Bookmark aria-hidden className={cn("size-4", { "fill-brand text-brand": saved })} />
    </button>
  );
}
