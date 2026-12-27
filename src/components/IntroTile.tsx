import { site, totalViews, videos } from "../data";
import { compact } from "../lib/utils";
import { Button, CopyButton } from "./Button";
import { StarButton } from "./StarButton";

export function IntroTile({ onSubmit }: { onSubmit: () => void }) {
  return (
    <div
      data-intro="fade"
      className="flex animate-rise flex-col justify-center px-2 py-6 motion-reduce:animate-none sm:py-2 [container-type:inline-size]"
    >
      <h1 className="text-[clamp(36px,13.4cqw,92px)] font-semibold leading-[1.02] tracking-[-0.045em]">
        One URL.
        <br />
        Seven seconds.
      </h1>
      <p className="mt-4 max-w-[460px] text-[17px] leading-[1.5] text-muted">
        <strong className="font-semibold text-ink">{compact(totalViews)} views on X</strong> from {videos.length} films,
        and every one started as a pasted link. Give your agent yours and post your launch tonight.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        <CopyButton text={site.install} label="Copy install command" />
        <StarButton />
        <Button variant="secondary" onClick={onSubmit}>
          Submit a video
        </Button>
      </div>
    </div>
  );
}
