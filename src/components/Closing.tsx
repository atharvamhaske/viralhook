import { cn } from "../lib/utils";
import { Arrow, Button } from "./Button";
import { StarButton } from "./StarButton";
import { gutter } from "./ui";

export function Closing({ onSponsor }: { onSponsor: () => void }) {
  return (
    <section data-intro="fade" aria-labelledby="closing-title" className={cn("pb-12", gutter)}>
      <div className="flex flex-col gap-8 rounded-[28px] bg-ink p-7 text-paper shadow-device sm:p-10 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2
            id="closing-title"
            className="text-[clamp(30px,3vw,44px)] font-semibold leading-[1.05] tracking-[-0.04em]"
          >
            Star it. <span className="text-brand">Or own the top slot.</span>
          </h2>
          <p className="mt-3 max-w-[520px] text-[15px] leading-[1.5] text-paper/65">
            The skill is free and open source, and a star helps the next builder find it. Sponsors go first on the wall,
            on this page and in the GitHub README.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2.5">
          <StarButton variant="primary" size="xl" label="Star on GitHub" />
          <Button variant="secondary" size="xl" onClick={onSponsor}>
            Get a sponsor slot
            <Arrow />
          </Button>
        </div>
      </div>
    </section>
  );
}
