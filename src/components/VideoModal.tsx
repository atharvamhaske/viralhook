import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { site, videos, type Video } from "../data";
import { prefersReducedMotion } from "../lib/hooks";
import { cn, compact, formatDate } from "../lib/utils";
import { ButtonLink, CopyButton, focusRing } from "./Button";
import { Player, type Playback } from "./Player";
import { SaveButton } from "./SaveButton";
import { Dialog, ExternalLink } from "./ui";

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col-reverse rounded-[14px] bg-tile px-3 py-2.5 shadow-track">
      <dt className="text-[12px] text-muted">{label}</dt>
      <dd className="text-[20px] font-semibold tabular-nums tracking-[-0.03em]">{compact(value)}</dd>
    </div>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-1.5">
      <dt className="text-muted">{label}</dt>
      <dd className="min-w-0 text-right font-medium tabular-nums">{children}</dd>
    </div>
  );
}

const similarTo = (video: Video) =>
  videos
    .filter((v) => v.id !== video.id)
    .sort((a, b) => Number(b.categories[0] === video.categories[0]) - Number(a.categories[0] === video.categories[0]))
    .slice(0, 2);

type Props = {
  video: Video | null;
  saved: boolean;
  onSave: (id: string) => void;
  onOpen: (id: string) => void;
  onClose: () => void;
};

export function VideoModal({ video, saved, onSave, onOpen, onClose }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const [last, setLast] = useState(video);
  const [playback, setPlayback] = useState<Playback>(() => ({ flashing: !prefersReducedMotion(), loop: true }));
  if (video && video !== last) setLast(video);
  const shown = video ?? last;

  useEffect(() => {
    scroller.current?.scrollTo(0, 0);
  }, [video?.id]);

  return (
    <Dialog
      open={video !== null}
      onClose={onClose}
      label={shown ? `${shown.product} film` : "Film"}
      className="max-w-[1480px]"
    >
      {shown && (
        <div
          ref={scroller}
          className="grid max-h-[calc(100dvh-26px)] overflow-y-auto overscroll-contain lg:grid-cols-[minmax(0,1fr)_360px]"
        >
          <div className="p-3 pt-14 sm:p-4 sm:pt-14 lg:pt-4">
            {video ? (
              <Player
                key={video.id}
                video={video}
                playback={playback}
                onPlayback={(change) => setPlayback((p) => ({ ...p, ...change }))}
              />
            ) : (
              <img src={shown.posterUrl} alt="" className="mb-10 aspect-video w-full rounded-2xl object-cover" />
            )}
            <div className="flex flex-wrap items-center justify-between gap-4 px-1 pb-1 pt-4">
              <div className="min-w-0">
                <h2 className="text-[28px] font-semibold leading-tight tracking-[-0.7px]">{shown.product}</h2>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[15px] text-muted">
                  {shown.creatorName}
                  <ExternalLink href={`https://x.com/${shown.xHandle}`}>@{shown.xHandle}</ExternalLink>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <SaveButton
                  product={shown.product}
                  saved={saved}
                  onToggle={() => onSave(shown.id)}
                  className="size-10"
                />
                <ButtonLink variant="secondary" size="sm" href={shown.productUrl} target="_blank" rel="noopener">
                  Visit site <ArrowUpRight aria-hidden className="size-3.5" />
                </ButtonLink>
                <ButtonLink variant="secondary" size="sm" href={shown.xPostUrl} target="_blank" rel="noopener">
                  Watch original post on X <ArrowUpRight aria-hidden className="size-3.5" />
                </ButtonLink>
              </div>
            </div>
          </div>

          <aside className="p-5 text-[14px] lg:pl-2">
            <h3 className="pr-10 text-[17px] font-semibold tracking-[-0.02em]">Prompt</h3>
            <p className="mt-3 break-words rounded-2xl bg-paper p-4 font-mono text-[13px] shadow-outline leading-[1.7]">
              {shown.prompt}
            </p>
            <div className="mt-3 grid gap-2.5">
              <CopyButton key={shown.id} size="sm" text={shown.prompt} label="Copy prompt" />
              <CopyButton size="sm" variant="secondary" text={site.install} label="Copy install command" />
            </div>
            <dl className="mt-6 grid grid-cols-3 gap-2">
              {shown.views !== null && <Stat label="Views on X" value={shown.views} />}
              {shown.likes !== null && <Stat label="Likes" value={shown.likes} />}
              {shown.bookmarks !== null && <Stat label="Bookmarks" value={shown.bookmarks} />}
            </dl>
            <dl className="mt-3">
              <Fact label="Posted">{formatDate(shown.date)}</Fact>
              <Fact label="Category">
                <span className="flex flex-wrap justify-end gap-1.5">
                  {shown.categories.map((c) => (
                    <span key={c} className="rounded-full bg-tile px-2 py-0.5 text-[13px] shadow-track">
                      {c}
                    </span>
                  ))}
                </span>
              </Fact>
              <Fact label="Skill">
                <ExternalLink href={site.repo}>viral-hook-launch</ExternalLink>
              </Fact>
            </dl>
            <h3 className="mt-7 text-[17px] font-semibold tracking-[-0.02em]">More films</h3>
            <ul className="mt-3 grid grid-cols-2 gap-2.5">
              {similarTo(shown).map((v) => (
                <li key={v.id}>
                  <button
                    type="button"
                    onClick={() => onOpen(v.id)}
                    className={cn(
                      "group block w-full rounded-[16px] bg-paper p-1.5 text-left shadow-outline",
                      "transition-[transform,background-color,box-shadow] duration-150 ease-out hover:bg-paper-hover active:scale-[0.97] active:shadow-outline-pressed motion-reduce:active:scale-100",
                      focusRing,
                    )}
                  >
                    <span className="relative block overflow-hidden rounded-[11px]">
                      <img src={v.posterUrl} alt="" loading="lazy" className="aspect-video w-full object-cover" />
                      <span aria-hidden className="absolute inset-0 rounded-[inherit] shadow-frame" />
                    </span>
                    <span className="flex items-baseline justify-between gap-2 px-1.5 pb-1 pt-2">
                      <span className="truncate text-[14px] font-semibold tracking-[-0.02em]">{v.product}</span>
                      {v.views !== null && (
                        <span className="shrink-0 text-[12px] tabular-nums text-muted">{compact(v.views)}</span>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      )}
    </Dialog>
  );
}
