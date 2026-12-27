import { ArrowUpRight, Bookmark, Check, Copy, Eye } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { pinnedFilmIds, type Video } from "../data";
import { prefersReducedMotion, useCopy } from "../lib/hooks";
import { cn, compact, domain } from "../lib/utils";
import { focusRing, Swap } from "./Button";
import { filmButton, textLink, tip } from "./ui";

/** Gaps shrink towards the end, so the cards arrive as one wave. */
export const cardDelay = (index: number) => ({ animationDelay: `${60 + 130 * (1 - 0.65 ** index)}ms` });
export const cardClass =
  "relative animate-rise rounded-[18px] p-1.5 transition-colors duration-200 ease-out hover:bg-tile has-[:focus-visible]:bg-tile motion-reduce:animate-none";
export const filmClass = "relative block aspect-video w-full overflow-hidden rounded-[12px]";
/** Controls shrink out of sight until the card is hovered or focused, then pop in one after another. */
const pop =
  "transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-opacity [@media(hover:hover)]:scale-75 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/film:scale-100 [@media(hover:hover)]:group-hover/film:opacity-100 [@media(hover:hover)]:group-has-[:focus-visible]/film:scale-100 [@media(hover:hover)]:group-has-[:focus-visible]/film:opacity-100";
const chip =
  "flex h-6 items-center gap-1 rounded-full bg-stage/60 px-2 text-[12px] font-medium tabular-nums text-paper shadow-[inset_0_0_0_0.5px_#ffffff33] backdrop-blur-md";

function Avatar({ handle, name }: { handle: string; name: string }) {
  const [missing, setMissing] = useState(false);
  const shape = "size-9 shrink-0 rounded-full bg-tile shadow-[0_0_0_0.5px_#00000029,0_1px_2px_#0000001f]";
  if (missing)
    return (
      <span aria-hidden className={cn(shape, "grid place-items-center text-[14px] font-semibold text-muted")}>
        {name.charAt(0).toUpperCase()}
      </span>
    );
  return (
    <img
      src={`/avatars/${handle}.jpg`}
      alt=""
      width={36}
      height={36}
      onError={() => setMissing(true)}
      className={cn(shape, "object-cover")}
    />
  );
}

type Props = { video: Video; index: number; saved: boolean; onSave: () => void; onOpen: () => void };

export function VideoCard({ video, index, saved, onSave, onOpen }: Props) {
  const player = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const { copied, copy } = useCopy(video.prompt);

  // Films loop while on screen, each starting a beat after the one before it.
  useEffect(() => {
    const film = player.current;
    if (!film || prefersReducedMotion()) return;
    let timer = 0;
    const observer = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timer);
      if (!entry.isIntersecting) return film.pause();
      timer = window.setTimeout(() => void film.play().catch(() => undefined), 150 + 140 * (index % 6));
    });
    observer.observe(film);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [index]);

  return (
    <article data-intro="film" style={cardDelay(index)} className={cn(cardClass, "group/film")}>
      <div data-intro="frame" className="relative">
        <button
          type="button"
          aria-label={`Play the ${video.product} film`}
          onClick={onOpen}
          className={cn(
            filmClass,
            "bg-stage shadow-[0_1px_2px_#0000001f] transition-transform duration-150 ease-out active:scale-[0.985] motion-reduce:active:scale-100",
            focusRing,
          )}
        >
          <img
            src={video.posterUrl}
            alt=""
            width={1280}
            height={720}
            className="absolute inset-0 size-full object-cover"
          />
          <video
            ref={player}
            src={video.previewUrl ?? video.videoUrl}
            muted
            loop
            playsInline
            preload="none"
            onPlaying={() => setPlaying(true)}
            className={cn("absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-300", {
              "opacity-100": playing,
            })}
          />
          <span aria-hidden className="absolute inset-0 rounded-[inherit] shadow-frame" />
          {pinnedFilmIds.includes(video.id) && (
            <span className="absolute left-2.5 top-2.5 flex h-6 items-center rounded-full bg-brand px-2 text-[12px] font-semibold text-white shadow-solid">
              Sponsor
            </span>
          )}
          <span className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between">
            <span className={chip}>{video.categories[0]}</span>
            {video.views !== null && (
              <span className={chip}>
                <Eye aria-hidden className="size-3.5" />
                {compact(video.views)}
                <span className="sr-only"> views on X</span>
              </span>
            )}
          </span>
        </button>
        <div className="absolute right-2.5 top-2.5 flex gap-1.5">
          <span className={cn(pop, { "group-hover/film:delay-[45ms]": false })}>
            <button
              type="button"
              aria-label={`Copy the ${video.product} prompt`}
              data-tip={copied ? "Copied" : "Copy prompt"}
              onClick={copy}
              className={cn(filmButton, tip)}
            >
              <Swap
                on={copied}
                from={<Copy aria-hidden className="size-4" />}
                to={<Check aria-hidden className="size-4" />}
              />
            </button>
          </span>
          <span className={cn(pop, { "group-hover/film:delay-[45ms]": true })}>
            <button
              type="button"
              aria-pressed={saved}
              aria-label={`Save ${video.product}`}
              data-tip={saved ? "Saved" : "Save"}
              onClick={onSave}
              className={cn(filmButton, tip)}
            >
              <Bookmark aria-hidden className={cn("size-4", { "fill-brand text-brand": saved })} />
            </button>
          </span>
        </div>
      </div>
      <div data-intro="fade" className="flex items-center gap-2.5 px-1 pb-1 pt-3">
        <Avatar handle={video.xHandle} name={video.creatorName} />
        <div className="min-w-0 grow leading-tight">
          <h3 className="truncate text-[15px] font-semibold tracking-[-0.02em]">
            <a href={video.productUrl} target="_blank" rel="noopener" className={textLink}>
              {domain(video.productUrl)}
            </a>
          </h3>
          <p className="mt-0.5 truncate text-[13px] text-muted">
            <a href={`https://x.com/${video.xHandle}`} target="_blank" rel="noopener" className={textLink}>
              @{video.xHandle}
            </a>
          </p>
        </div>
        <a
          href={video.xPostUrl}
          target="_blank"
          rel="noopener"
          aria-label={`Open the ${video.product} post on X`}
          data-tip="Open on X"
          className={cn(
            tip,
            "grid size-8 shrink-0 place-items-center rounded-full bg-paper text-muted shadow-outline",
            "transition-[transform,color,box-shadow] duration-150 ease-out hover:text-ink active:scale-[0.94] active:shadow-outline-pressed motion-reduce:active:scale-100",
            focusRing,
          )}
        >
          <ArrowUpRight aria-hidden className="size-4" />
        </a>
      </div>
    </article>
  );
}
