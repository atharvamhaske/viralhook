import { StrictMode, useEffect, useId, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { CopyButton, focusRing } from "./components/Button";
import { cn } from "./lib/utils";

const field = cn(
  "mt-1.5 h-11 w-full rounded-xl bg-paper px-3 text-[16px] font-normal text-ink shadow-outline transition-colors duration-150 placeholder:text-faint hover:bg-paper-hover focus-visible:bg-paper sm:text-[15px]",
  focusRing,
  "focus-visible:outline-offset-0",
);
const label = "block text-[14px] font-medium text-ink";
const panel = "rounded-[12px] bg-paper p-4 shadow-outline sm:p-5";

function Field({ name, hint, ...props }: { name: string; hint?: string } & React.ComponentProps<"input">) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={label}>
        {name}
        {hint && <span className="ml-1.5 font-normal text-faint">{hint}</span>}
      </label>
      <input id={id} className={field} autoComplete="off" spellCheck={false} {...props} />
    </div>
  );
}

function Row({ name, value, ok }: { name: string; value: ReactNode; ok?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5 text-[15px]">
      <dt className="text-muted">{name}</dt>
      <dd className="flex items-center gap-2 font-semibold tabular-nums">
        {value}
        {ok !== undefined && (
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[12px] font-semibold",
              ok ? "bg-brand text-white" : "bg-tile text-muted",
            )}
          >
            {ok ? "Matches" : "Differs"}
          </span>
        )}
      </dd>
    </div>
  );
}

const tag = (value: string) => value.trim().toLowerCase().replace(/\s+/g, "-");

function UtmBuilder() {
  const [form, setForm] = useState({ url: "", source: "x", medium: "social", campaign: "launch", content: "" });
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: e.target.value });

  let result = "";
  try {
    const raw = form.url.trim();
    const link = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    if (raw && link.hostname.includes(".")) {
      for (const key of ["source", "medium", "campaign", "content"] as const) {
        if (tag(form[key])) link.searchParams.set(`utm_${key}`, tag(form[key]));
      }
      result = link.toString();
    }
  } catch {
    result = "";
  }

  return (
    <div className={panel}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field name="Your link" placeholder="your-site.com" inputMode="url" value={form.url} onChange={set("url")} />
        </div>
        <Field name="Source" placeholder="x" value={form.source} onChange={set("source")} />
        <Field name="Medium" placeholder="social" value={form.medium} onChange={set("medium")} />
        <Field name="Campaign" placeholder="launch" value={form.campaign} onChange={set("campaign")} />
        <Field name="Content" hint="optional" placeholder="video" value={form.content} onChange={set("content")} />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl bg-tile p-3 shadow-track">
        <p
          aria-live="polite"
          className={cn(
            "min-w-0 flex-1 break-all font-mono text-[14px] leading-[1.5]",
            result ? "text-ink" : "text-faint",
          )}
        >
          {result || "Type your link to see the tagged version."}
        </p>
        <CopyButton
          text={result}
          label="Copy"
          disabled={!result}
          className="disabled:pointer-events-none disabled:opacity-50"
        />
      </div>
    </div>
  );
}

const LIMIT = 280;
const LINK = 23;
const links = /(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s]*)?/gi;
/** X counts these ranges as one character and everything else, emoji included, as two. */
const single = (code: number) =>
  code <= 0x10ff ||
  (code >= 0x2000 && code <= 0x200d) ||
  (code >= 0x2010 && code <= 0x201f) ||
  (code >= 0x2032 && code <= 0x2037);

function countPost(text: string) {
  const found = text.match(links) ?? [];
  const rest = text.replace(links, "").normalize("NFC");
  let count = found.length * LINK;
  const segmenter = "Segmenter" in Intl ? new Intl.Segmenter() : null;
  const pieces = segmenter ? [...segmenter.segment(rest)].map((s) => s.segment) : [...rest];
  for (const piece of pieces) {
    if (/\p{Extended_Pictographic}/u.test(piece)) count += 2;
    else for (const char of piece) count += single(char.codePointAt(0) ?? 0) ? 1 : 2;
  }
  return { count, links: found.length };
}

function PostLength() {
  const [text, setText] = useState("");
  const id = useId();
  const { count, links: linkCount } = countPost(text);
  const left = LIMIT - count;
  return (
    <div className={panel}>
      <label htmlFor={id} className={label}>
        Your post
      </label>
      <textarea
        id={id}
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste or write your launch post"
        className={cn(field, "h-auto resize-y py-2.5 leading-[1.5]")}
      />
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-tile">
        <div
          className={cn(
            "h-full origin-left rounded-full transition-transform duration-150 ease-out motion-reduce:transition-none",
            left < 0 ? "bg-ink" : "bg-brand",
          )}
          style={{ transform: `scaleX(${Math.min(1, count / LIMIT)})` }}
        />
      </div>
      <dl aria-live="polite" className="mt-2">
        <Row name="Counted by X" value={`${count} of ${LIMIT}`} />
        <Row name={left < 0 ? "Over by" : "Left"} value={Math.abs(left)} />
        <Row name="Links, 23 each" value={linkCount} />
      </dl>
    </div>
  );
}

type Facts = { name: string; width: number; height: number; seconds: number; bytes: number };

function VideoCheck() {
  const [facts, setFacts] = useState<Facts | null>(null);
  const [error, setError] = useState("");
  const [src, setSrc] = useState("");
  const id = useId();
  useEffect(() => () => URL.revokeObjectURL(src), [src]);

  const read = (file?: File) => {
    if (!file) return;
    setError("");
    setFacts(null);
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      setFacts({
        name: file.name,
        width: video.videoWidth,
        height: video.videoHeight,
        seconds: video.duration,
        bytes: file.size,
      });
      setSrc(url);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      setError("This browser cannot read that file. Try an MP4.");
    };
    video.src = url;
  };

  return (
    <div className={panel}>
      <label
        htmlFor={id}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          read(e.dataTransfer.files[0]);
        }}
        className={cn(
          "grid cursor-pointer place-items-center rounded-xl bg-tile px-4 py-9 text-center shadow-track transition-colors duration-150 hover:bg-tile-hover",
          "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand",
        )}
      >
        <span className="text-[15px] font-semibold">Choose a video, or drop one here</span>
        <span className="mt-1 text-[14px] text-muted">It is read on your computer and never uploaded.</span>
        <input id={id} type="file" accept="video/*" className="sr-only" onChange={(e) => read(e.target.files?.[0])} />
      </label>
      <div aria-live="polite">
        {error && <p className="mt-4 text-[15px] text-muted">{error}</p>}
        {facts && (
          <dl className="mt-3">
            <Row name="File" value={<span className="max-w-[220px] truncate font-medium">{facts.name}</span>} />
            <Row
              name="Resolution"
              value={`${facts.width} x ${facts.height}`}
              ok={facts.width === 1920 && facts.height === 1080}
            />
            <Row name="Shape" value="16:9" ok={Math.abs(facts.width / facts.height - 16 / 9) < 0.01} />
            <Row
              name="Length"
              value={`${facts.seconds.toFixed(2)} s`}
              ok={facts.seconds >= 6.9 && facts.seconds <= 7.2}
            />
            <Row name="Size" value={`${(facts.bytes / 1048576).toFixed(1)} MB`} />
          </dl>
        )}
      </div>
    </div>
  );
}

const all: Record<string, () => ReactNode> = {
  "utm-builder": UtmBuilder,
  "x-post-length": PostLength,
  "launch-video-check": VideoCheck,
};

export function mountTool(el: HTMLElement) {
  const Tool = all[el.dataset.tool ?? ""];
  if (Tool)
    createRoot(el).render(
      <StrictMode>
        <Tool />
      </StrictMode>,
    );
}
