import { site, totalViews, videos } from "../data";
import { cn, compact } from "../lib/utils";
import { Arrow, Button, CopyButton } from "./Button";
import { gutter, kicker } from "./ui";

const enter = "animate-rise motion-reduce:animate-none";

export function Hero({ onSubmit }: { onSubmit: () => void }) {
  const facts = ["1920x1080", "60fps", "Remotion", "Free & MIT", `${videos.length} films`, `${compact(totalViews)} views on X`];
  return (
    <section className={cn("flex flex-col items-center pb-12 pt-14 text-center sm:pb-14 sm:pt-[72px]", gutter)}>
      <p className={cn(kicker, enter)}>Open-source agent skill</p>
      <h1
        className={cn(
          "mt-4 font-display text-[clamp(42px,11.5vw,68px)] font-medium leading-[1.05] tracking-[-0.045em] [animation-delay:60ms]",
          enter,
        )}
      >
        One URL.{" "}
        <span className="inline-block">
          <span className="bg-[linear-gradient(theme(colors.accent.soft),theme(colors.accent.soft))] bg-[length:100%_46%] bg-[position:left_78%] bg-no-repeat">
            Seven
          </span>{" "}
          seconds.
        </span>
      </h1>
      <p className={cn("mt-4 max-w-[460px] text-[16px] leading-[1.7] text-muted [animation-delay:120ms]", enter)}>
        Real launch videos built with viral-hook-launch. Browse what people shipped, or run the skill on your own site.
      </p>
      <div className={cn("mt-7 grid w-full max-w-[440px] gap-2.5 [animation-delay:180ms] md:flex md:w-auto md:max-w-none", enter)}>
        <CopyButton
          variant="secondary"
          text={site.install}
          aria-label="Copy the install command"
          className="min-w-0 justify-between gap-3 px-3.5 font-mono text-[12px] tracking-[-0.03em] sm:text-[13px]"
        >
          <span className="min-w-0 truncate">
            <span className="text-faint">$</span> {site.install}
          </span>
        </CopyButton>
        <Button onClick={onSubmit}>
          Submit your video <Arrow />
        </Button>
      </div>
      <ul
        className={cn(
          "mt-7 flex flex-wrap justify-center gap-x-4 gap-y-1.5 font-mono text-[11px] tabular-nums text-faint [animation-delay:240ms]",
          enter,
        )}
      >
        {facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
    </section>
  );
}
