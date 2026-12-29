import { Maximize, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "../lib/utils";
import { focusRing } from "./Button";

const stamp = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

const control = cn(
  "grid size-8 shrink-0 place-items-center rounded-full text-white/80 transition-[background-color,color,transform] duration-150 ease-out hover:bg-white/15 hover:text-white active:scale-[0.94]",
  focusRing,
);

/** A sample film with our own controls: a play button on the poster, then a small bar over the picture. */
export function Clip({
  src,
  poster,
  label,
  className,
}: {
  src: string;
  poster?: string;
  label: string;
  className?: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const scrubber = useRef<HTMLInputElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [length, setLength] = useState(0);
  const [failed, setFailed] = useState(false);

  const paint = () => {
    const el = film.current;
    if (!el || !fill.current || !scrubber.current || !time.current) return;
    fill.current.style.transform = `scaleX(${Math.min(1, el.currentTime / (el.duration || 1))})`;
    scrubber.current.value = String(el.currentTime);
    time.current.textContent = stamp(el.currentTime);
  };

  useEffect(() => {
    if (!playing) return;
    let id = requestAnimationFrame(function tick() {
      paint();
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [playing]);

  const play = () => {
    const el = film.current;
    if (!el) return;
    for (const other of document.querySelectorAll("video")) if (other !== el) other.pause();
    if (el.ended) el.currentTime = 0;
    setStarted(true);
    void el.play().catch(() => undefined);
  };
  const toggle = () => (film.current?.paused ? play() : film.current?.pause());
  const seek = (to: number) => {
    const el = film.current;
    if (el) el.currentTime = Math.max(0, Math.min(el.duration || 0, to));
  };
  const full = () => {
    const el = film.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (frame.current?.requestFullscreen) void frame.current.requestFullscreen();
    else el?.webkitEnterFullscreen?.();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target instanceof HTMLInputElement) return;
    const at = film.current?.currentTime ?? 0;
    if (e.key === "k" || (e.key === " " && e.target === e.currentTarget)) toggle();
    else if (e.key === "ArrowLeft") seek(at - 2);
    else if (e.key === "ArrowRight") seek(at + 2);
    else if (e.key === "m") setMuted((m) => !m);
    else if (e.key === "f") full();
    else return;
    e.preventDefault();
  };

  return (
    <div
      ref={frame}
      role="group"
      aria-label={label}
      tabIndex={started ? 0 : -1}
      onKeyDown={onKeyDown}
      className={cn(
        "group/clip relative aspect-video overflow-hidden rounded-[12px] bg-stage outline-none [&:fullscreen]:rounded-none",
        className,
      )}
    >
      <video
        ref={film}
        src={src}
        poster={poster}
        muted={muted}
        playsInline
        preload="none"
        onClick={toggle}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onSeeked={paint}
        onLoadedMetadata={(e) => setLength(e.currentTarget.duration)}
        onError={() => setFailed(true)}
        className="size-full cursor-pointer object-contain"
      />
      {failed && (
        <p className="absolute inset-0 grid place-content-center bg-stage px-6 text-center text-[14px] text-paper">
          This film did not load. Check your connection and try again.
        </p>
      )}
      {!started && !failed && (
        <button
          type="button"
          aria-label={`Play: ${label}`}
          onClick={play}
          className="group/play absolute inset-0 grid place-items-center outline-none"
        >
          <span className="grid size-14 place-items-center rounded-full bg-white text-ink shadow-card transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/play:scale-[1.06] group-focus-visible/play:ring-2 group-focus-visible/play:ring-brand group-active/play:scale-[0.96] motion-reduce:transition-none">
            <Play aria-hidden className="ml-0.5 size-5 fill-current" />
          </span>
        </button>
      )}
      {started && !failed && (
        <div
          className={cn(
            "absolute inset-x-2 bottom-2 flex items-center gap-0.5 rounded-full bg-ink/75 py-1 pl-1 pr-1.5 backdrop-blur-md transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
            playing &&
              "translate-y-1 opacity-0 focus-within:translate-y-0 focus-within:opacity-100 group-hover/clip:translate-y-0 group-hover/clip:opacity-100",
          )}
        >
          <button
            type="button"
            aria-label={playing ? "Pause" : "Play"}
            onClick={toggle}
            className={cn(control, "text-white")}
          >
            {playing ? (
              <Pause aria-hidden className="size-4 fill-current" />
            ) : (
              <Play aria-hidden className="ml-0.5 size-4 fill-current" />
            )}
          </button>
          <span className="mx-1 shrink-0 text-[12px] tabular-nums text-white/80">
            <span ref={time}>0:00</span>
            {length > 0 && <span className="text-white/50"> / {stamp(length)}</span>}
          </span>
          <span className="relative mx-1.5 h-8 min-w-0 grow">
            <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-white/25">
              <span ref={fill} className="block size-full origin-left scale-x-0 bg-brand" />
            </span>
            <input
              ref={scrubber}
              type="range"
              aria-label="Seek"
              min={0}
              max={length || 1}
              step={0.05}
              defaultValue={0}
              onChange={(e) => seek(Number(e.target.value))}
              className={cn(
                "absolute inset-0 w-full cursor-pointer appearance-none rounded bg-transparent",
                "[&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white",
                "[&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white",
                focusRing,
              )}
            />
          </span>
          <button
            type="button"
            aria-pressed={!muted}
            aria-label={muted ? "Turn sound on" : "Turn sound off"}
            onClick={() => setMuted((m) => !m)}
            className={control}
          >
            {muted ? <VolumeX aria-hidden className="size-4" /> : <Volume2 aria-hidden className="size-4" />}
          </button>
          <button type="button" aria-label="Full screen" onClick={full} className={control}>
            <Maximize aria-hidden className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
