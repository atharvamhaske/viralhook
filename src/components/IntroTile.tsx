import { site, totalViews, videos } from "../data";
import { compact } from "../lib/utils";
import { Button, CopyButton } from "./Button";
import { StarButton } from "./StarButton";

export function IntroTile({ onSubmit }: { onSubmit: () => void }) {
  return (
    <div
      data-intro="fade"
      className="flex animate-rise flex-col justify-center px-2 py-6 motion-reduce:animate-none sm:py-2 md:pr-6"
    >
      <h1 className="text-[clamp(38px,3.75vw,60px)] font-semibold leading-[1.05] tracking-[-0.045em]">
        One URL.
        <br />
        Seven seconds.
      </h1>
      <p className="mt-3 max-w-[420px] text-[16px] leading-[1.5] text-muted">
        Launch videos made with one agent skill. {videos.length} films, {compact(totalViews)} views on X. Watch one,
        then make yours.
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
