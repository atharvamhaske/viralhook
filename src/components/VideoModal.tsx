import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { site, videos, type Video } from "../data";
import { prefersReducedMotion } from "../lib/hooks";
import { cn, formatDate } from "../lib/utils";
import { ButtonLink, CopyButton, focusRing } from "./Button";
import { Player, type Playback } from "./Player";
import { SaveButton } from "./SaveButton";
import { Dialog, ExternalLink } from "./ui";

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-1.5">
      <dt className="text-muted">{label}</dt>
      <dd className="min-w-0 text-right tabular-nums">{children}</dd>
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
            <h3 className="pr-10 text-[16px] font-semibold">Prompt</h3>
            <p className="mt-3 break-words rounded-2xl bg-paper p-4 font-mono text-[13px] shadow-outline leading-[1.7]">
              {shown.prompt}
            </p>
            <div className="mt-3 grid gap-2.5">
              <CopyButton key={shown.id} size="sm" text={shown.prompt} label="Copy prompt" />
              <CopyButton size="sm" variant="secondary" text={site.install} label="Copy install command" />
            </div>
            <dl className="mt-6">
              {shown.views !== null && <Fact label="Views on X">{shown.views.toLocaleString("en")}</Fact>}
              {shown.likes !== null && <Fact label="Likes">{shown.likes.toLocaleString("en")}</Fact>}
              {shown.bookmarks !== null && <Fact label="Bookmarks">{shown.bookmarks.toLocaleString("en")}</Fact>}
              <Fact label="Posted">{formatDate(shown.date)}</Fact>
              <Fact label="Category">{shown.categories.join(", ")}</Fact>
              <Fact label="Skill">
                <ExternalLink href={site.repo}>viral-hook-launch</ExternalLink>
              </Fact>
            </dl>
            <h3 className="mt-6 text-[16px] font-semibold">More films</h3>
            <ul className="mt-3 grid grid-cols-2 gap-2.5">
              {similarTo(shown).map((v) => (
                <li key={v.id}>
                  <button
                    type="button"
                    onClick={() => onOpen(v.id)}
                    className={cn(
                      "group block w-full rounded-xl text-left transition-transform duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100",
                      focusRing,
                    )}
                  >
                    <img
                      src={v.posterUrl}
                      alt=""
                      loading="lazy"
                      className="aspect-video w-full rounded-xl object-cover shadow-outline"
                    />
                    <span className="mt-1 block text-[13px] text-muted transition-colors duration-150 group-hover:text-ink">
                      {v.product}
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
