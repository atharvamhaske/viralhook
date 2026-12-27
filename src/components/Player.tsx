import { Maximize, Pause, Play, Repeat, Volume2, VolumeX, Zap, ZapOff } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { FLASH_END, type Video } from "../data";
import { prefersReducedMotion } from "../lib/hooks";
import { clock, cn } from "../lib/utils";
import { focusRing } from "./Button";
import { iconButton } from "./ui";

function Toggle({
  on,
  label,
  onClick,
  children,
}: {
  on: boolean;
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(iconButton, "aria-pressed:text-ink")}
    >
      {children}
    </button>
  );
}

export type Playback = { flashing: boolean; loop: boolean };

export function Player({
  video,
  playback: { flashing, loop },
  onPlayback,
}: {
  video: Video;
  playback: Playback;
  onPlayback: (change: Partial<Playback>) => void;
}) {
  const film = useRef<HTMLVideoElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const scrubber = useRef<HTMLInputElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const group = useRef<HTMLDivElement>(null);
  const [calm] = useState(prefersReducedMotion);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);
  const [length, setLength] = useState(7);
  const start = flashing ? 0 : FLASH_END;

  useEffect(() => {
    group.current?.setAttribute("autofocus", "");
    group.current?.focus();
  }, []);

  const paint = () => {
    const el = film.current;
    if (!el || !fill.current || !scrubber.current || !time.current) return;
    fill.current.style.transform = `scaleX(${Math.min(1, el.currentTime / (el.duration || 1))})`;
    scrubber.current.value = String(el.currentTime);
    time.current.textContent = clock(el.currentTime);
  };

  useEffect(() => {
    if (!playing) return;
    let id = requestAnimationFrame(function tick() {
      paint();
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [playing]);

  useEffect(() => {
    const el = film.current;
    if (el && el.currentTime < start) el.currentTime = start;
  }, [start]);

  const play = () => {
    const el = film.current;
    if (!el) return;
    if (el.ended) el.currentTime = start;
    void el.play().catch(() => undefined);
  };
  const toggle = () => (film.current?.paused ? play() : film.current?.pause());
  const seek = (to: number) => {
    const el = film.current;
    if (el) el.currentTime = Math.max(start, Math.min((el.duration || Infinity) - 0.05, to));
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    const at = film.current?.currentTime ?? 0;
    if (e.key === " " || e.key === "k") toggle();
    else if (e.key === "ArrowLeft") seek(at - 0.5);
    else if (e.key === "ArrowRight") seek(at + 0.5);
    else return;
    e.preventDefault();
  };

  return (
    <div
      ref={group}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      aria-label={`${video.product} film. Space plays and pauses, arrow keys seek.`}
      role="group"
      className="outline-none"
    >
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-stage">
        <video
          ref={film}
          src={video.videoUrl}
          poster={video.posterUrl}
          autoPlay={!calm}
          muted={muted}
          playsInline
          preload="auto"
          onClick={toggle}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onSeeked={paint}
          onLoadedMetadata={(e) => {
            setLength(e.currentTarget.duration);
            if (start) seek(start);
          }}
          onEnded={() => {
            if (!loop) return;
            seek(start);
            play();
          }}
          onError={() => setFailed(true)}
          className="size-full"
        />
        {failed && (
          <p className="absolute inset-0 grid place-content-center bg-stage px-6 text-center text-[14px] text-paper">
            This film did not load. Check your connection and open it again.
          </p>
        )}
      </div>
      <div className="mt-2 flex items-center gap-1">
        <button
          type="button"
          aria-label={playing ? "Pause" : "Play"}
          onClick={toggle}
          className={cn(iconButton, "text-ink")}
        >
          {playing ? (
            <Pause aria-hidden className="size-4 fill-current" />
          ) : (
            <Play aria-hidden className="size-4 fill-current" />
          )}
        </button>
        <span className="mr-2 shrink-0 text-[13px] tabular-nums text-muted">
          <span ref={time}>0:00</span> / {video.duration}
        </span>
        <span className="relative mr-2 h-8 min-w-0 grow">
          <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-line">
            <span ref={fill} className="block size-full origin-left scale-x-0 bg-brand" />
          </span>
          <input
            ref={scrubber}
            type="range"
            aria-label="Seek"
            min={0}
            max={length}
            step={0.05}
            defaultValue={0}
            onChange={(e) => seek(Number(e.target.value))}
            className={cn(
              "absolute inset-0 w-full cursor-pointer appearance-none rounded bg-transparent",
              "[&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-brand",
              "[&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-brand",
              focusRing,
            )}
          />
        </span>
        {video.hasSound && (
          <Toggle on={!muted} label={muted ? "Turn sound on" : "Turn sound off"} onClick={() => setMuted((m) => !m)}>
            {muted ? <VolumeX aria-hidden className="size-4" /> : <Volume2 aria-hidden className="size-4" />}
          </Toggle>
        )}
        <Toggle
          on={flashing}
          label={flashing ? "Flashing opening: on. Press to skip it" : "Flashing opening: skipped. Press to show it"}
          onClick={() => onPlayback({ flashing: !flashing })}
        >
          {flashing ? <Zap aria-hidden className="size-4" /> : <ZapOff aria-hidden className="size-4" />}
        </Toggle>
        <Toggle on={loop} label={loop ? "Loop: on" : "Loop: off"} onClick={() => onPlayback({ loop: !loop })}>
          <Repeat aria-hidden className={cn("size-4", { "text-ink": loop })} />
        </Toggle>
        <button
          type="button"
          aria-label="Full screen"
          title="Full screen"
          onClick={() => void film.current?.requestFullscreen?.()}
          className={cn(iconButton, "hidden sm:inline-grid")}
        >
          <Maximize aria-hidden className="size-4" />
        </button>
      </div>
    </div>
  );
}
