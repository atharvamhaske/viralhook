import { ArrowUpRight, Maximize2, Play } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";
import type { Video } from "../data";
import { prefersReducedMotion } from "../lib/hooks";
import { cn, compact, formatDate } from "../lib/utils";
import { focusRing } from "./Button";
import { SaveButton } from "./SaveButton";
import { ExternalLink } from "./ui";

const badge = "absolute rounded bg-stage/85 px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-paper";

type Props = { video: Video; index: number; saved: boolean; onSave: () => void; onOpen: () => void };

export function VideoCard({ video, index, saved, onSave, onOpen }: Props) {
  const player = useRef<HTMLVideoElement>(null);
  const [wanted, setWanted] = useState(false);
  const [playing, setPlaying] = useState(false);

  const preview = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || prefersReducedMotion()) return;
    setWanted(true);
    void player.current?.play().catch(() => undefined);
  };
  const stop = () => {
    setWanted(false);
    setPlaying(false);
    if (!player.current) return;
    player.current.pause();
    player.current.currentTime = 0;
  };

  return (
    <article
      style={{ animationDelay: `${240 + index * 50}ms` }}
      className="flex animate-rise flex-col rounded-2xl border border-line bg-paper p-1.5 transition-colors duration-150 hover:border-key-line motion-reduce:animate-none"
    >
      <button
        type="button"
        aria-label={`Play the ${video.product} film`}
        onClick={onOpen}
        onPointerEnter={preview}
        onPointerLeave={stop}
        className={cn(
          "group relative block aspect-video w-full overflow-hidden rounded-[10px] bg-stage transition-transform duration-150 ease-out active:scale-[0.985] motion-reduce:active:scale-100",
          focusRing,
        )}
      >
        <img src={video.posterUrl} alt="" loading="lazy" width={1280} height={720} className="absolute inset-0 size-full object-cover" />
        <video
          ref={player}
          src={video.previewUrl ?? video.videoUrl}
          muted
          loop
          playsInline
          preload="none"
          onPlaying={() => setPlaying(true)}
          className={cn("absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-150", {
            "opacity-100": wanted && playing,
          })}
        />
        <span className={cn(badge, "left-2 top-2")}>
          {video.views === null ? "New" : `${compact(video.views)} views`}
        </span>
        <span className="absolute right-2 top-2 grid size-7 scale-95 place-items-center rounded-md bg-paper text-ink opacity-0 transition-[transform,opacity] duration-150 ease-out group-hover:scale-100 group-hover:opacity-100 motion-reduce:scale-100">
          <Maximize2 aria-hidden className="size-3.5" />
        </span>
        <span className={cn(badge, "bottom-2 right-2 flex items-center gap-1")}>
          <Play aria-hidden className="size-2.5 fill-current" />
          {video.duration}
        </span>
      </button>
      <div className="flex grow flex-col justify-between gap-2.5 px-2 pb-1 pt-3">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="truncate text-[15px] font-medium tracking-[-0.2px]">
            <button type="button" onClick={onOpen} className={cn("rounded-sm", focusRing)}>
              {video.product}
            </button>
          </h3>
          <p className="shrink-0 font-mono text-[11px] text-faint">
            {video.categories[0]} · {formatDate(video.date).replace(/, \d{4}$/, "")}
          </p>
        </div>
        <div className="flex items-center justify-between gap-2 text-[12px]">
            <a
              href={`https://x.com/${video.xHandle}`}
              target="_blank"
              rel="noopener"
              className={cn("group/creator flex min-w-0 items-center gap-2 rounded-sm text-muted", focusRing)}
            >
              <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-ink text-[11px] font-medium text-paper">
                {video.creatorName[0]}
              </span>
              <span className="truncate transition-colors duration-150 group-hover/creator:text-accent-dark">
                @{video.xHandle}
              </span>
            </a>
          <span className="flex shrink-0 items-center gap-1 text-muted">
              <ExternalLink href={video.xPostUrl} className="inline-flex items-center gap-0.5 py-1.5">
                Open on X <ArrowUpRight aria-hidden className="size-3" />
              </ExternalLink>
            <SaveButton product={video.product} saved={saved} onToggle={onSave} />
          </span>
        </div>
      </div>
    </article>
  );
}
