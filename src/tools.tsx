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

const attr = (text: string) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function SharePreview() {
  const [form, setForm] = useState({ title: "", description: "", url: "", image: "" });
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: e.target.value });
  const title = form.title.trim() || "Your page title";
  const description = form.description.trim() || "One sentence about what the product does.";
  const address = form.url.trim() || "https://your-site.com";
  const image = form.image.trim();
  let host = "your-site.com";
  try {
    host = new URL(/^https?:\/\//i.test(address) ? address : `https://${address}`).hostname.replace(/^www\./, "");
  } catch {
    host = "your-site.com";
  }
  const tags = [
    `<meta property="og:title" content="${attr(title)}" />`,
    `<meta property="og:description" content="${attr(description)}" />`,
    `<meta property="og:url" content="${attr(address)}" />`,
    `<meta property="og:type" content="website" />`,
    image && `<meta property="og:image" content="${attr(image)}" />`,
    `<meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}" />`,
    `<meta name="twitter:title" content="${attr(title)}" />`,
    `<meta name="twitter:description" content="${attr(description)}" />`,
    image && `<meta name="twitter:image" content="${attr(image)}" />`,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div className={panel}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="Title" placeholder="Your page title" value={form.title} onChange={set("title")} />
        <Field
          name="Page address"
          placeholder="https://your-site.com"
          inputMode="url"
          value={form.url}
          onChange={set("url")}
        />
        <div className="sm:col-span-2">
          <Field
            name="Description"
            placeholder="One sentence about what the product does."
            value={form.description}
            onChange={set("description")}
          />
        </div>
        <div className="sm:col-span-2">
          <Field
            name="Image address"
            hint="optional"
            placeholder="https://your-site.com/og.png"
            inputMode="url"
            value={form.image}
            onChange={set("image")}
          />
        </div>
      </div>
      <p className={cn(label, "mt-6")}>How the card looks</p>
      <div className="mt-1.5 max-w-[440px] overflow-hidden rounded-2xl bg-paper shadow-outline">
        <div className="grid aspect-[1.91/1] place-items-center bg-tile text-[14px] text-faint">
          {image ? <img src={image} alt="" className="size-full object-cover" /> : "No image yet"}
        </div>
        <div className="px-3.5 py-3">
          <p className="truncate text-[13px] text-faint">{host}</p>
          <p className="truncate text-[15px] font-semibold">{title}</p>
          <p className="line-clamp-2 text-[14px] leading-[1.4] text-muted">{description}</p>
        </div>
      </div>
      <div className="mt-6 flex items-center justify-between gap-3">
        <p className={label}>The tags</p>
        <CopyButton text={tags} label="Copy" variant="secondary" size="sm" />
      </div>
      <pre className="mt-1.5 overflow-x-auto rounded-xl bg-tile p-3 font-mono text-[13px] leading-[1.6] text-ink shadow-track">
        <code>{tags}</code>
      </pre>
    </div>
  );
}

/** Cuts text into posts that fit, at blank lines first, then sentence ends, then words. */
function splitThread(text: string, numbered: boolean) {
  const room = LIMIT - (numbered ? 6 : 0);
  const posts: string[] = [];
  let current = "";
  const push = (piece: string, joiner: string) => {
    const joined = current ? current + joiner + piece : piece;
    if (countPost(joined).count <= room) current = joined;
    else {
      if (current) posts.push(current);
      current = piece;
    }
  };
  for (const paragraph of text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)) {
    if (current) (posts.push(current), (current = ""));
    for (const sentence of paragraph.match(/[^.!?\n]+[.!?]*\s*|\n/g) ?? [paragraph]) {
      const piece = sentence.trim();
      if (!piece) continue;
      if (countPost(piece).count <= room) push(piece, " ");
      else for (const word of piece.split(/\s+/)) push(word, " ");
    }
  }
  if (current) posts.push(current);
  return numbered && posts.length > 1 ? posts.map((post, i) => `${post} ${i + 1}/${posts.length}`) : posts;
}

function ThreadSplitter() {
  const [text, setText] = useState("");
  const [numbered, setNumbered] = useState(true);
  const id = useId();
  const posts = splitThread(text, numbered);
  return (
    <div className={panel}>
      <label htmlFor={id} className={label}>
        Your text
      </label>
      <textarea
        id={id}
        rows={8}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste the long version of your launch post"
        className={cn(field, "h-auto resize-y py-2.5 leading-[1.5]")}
      />
      <label className="mt-3 flex w-fit cursor-pointer items-center gap-2.5 text-[15px] text-muted">
        <input
          type="checkbox"
          checked={numbered}
          onChange={(e) => setNumbered(e.target.checked)}
          className={cn("size-4 accent-brand", focusRing)}
        />
        Number the posts
      </label>
      <p aria-live="polite" className="mt-5 text-[14px] font-medium text-ink">
        {posts.length ? `${posts.length} ${posts.length === 1 ? "post" : "posts"}` : "The posts show here."}
      </p>
      <ol className="mt-2 grid gap-2.5">
        {posts.map((post, i) => (
          <li key={i} className="rounded-xl bg-tile p-3 shadow-track">
            <p className="whitespace-pre-wrap break-words text-[15px] leading-[1.5]">{post}</p>
            <div className="mt-2.5 flex items-center justify-between gap-3">
              <span className="text-[13px] tabular-nums text-faint">
                {countPost(post).count} of {LIMIT}
              </span>
              <CopyButton text={post} label="Copy" variant="secondary" size="sm" />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

const cities = [
  { name: "San Francisco", zone: "America/Los_Angeles" },
  { name: "New York", zone: "America/New_York" },
  { name: "London", zone: "Europe/London" },
  { name: "Berlin", zone: "Europe/Berlin" },
  { name: "Bengaluru", zone: "Asia/Kolkata" },
  { name: "Singapore", zone: "Asia/Singapore" },
  { name: "Tokyo", zone: "Asia/Tokyo" },
  { name: "Sydney", zone: "Australia/Sydney" },
];
const pad = (n: number) => String(n).padStart(2, "0");
const localInput = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

function LaunchTime() {
  const [value, setValue] = useState(() => {
    const next = new Date();
    next.setHours(next.getHours() + 1, 0, 0, 0);
    return localInput(next);
  });
  const id = useId();
  const when = new Date(value);
  const valid = !Number.isNaN(when.getTime());
  const mine = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return (
    <div className={panel}>
      <label htmlFor={id} className={label}>
        When you will post
      </label>
      <input
        id={id}
        type="datetime-local"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className={cn(field, "sm:max-w-[280px]")}
      />
      <p className="mt-1.5 text-[13px] text-faint">In your time zone: {mine}</p>
      <dl aria-live="polite" className="mt-3">
        {valid &&
          cities.map((city) => {
            const hour = Number(
              new Intl.DateTimeFormat("en", { hour: "numeric", hourCycle: "h23", timeZone: city.zone }).format(when),
            );
            const night = hour >= 23 || hour < 7;
            return (
              <div key={city.zone} className="flex items-center justify-between gap-4 py-2.5 text-[15px]">
                <dt className="text-muted">{city.name}</dt>
                <dd className="flex items-center gap-2 font-semibold tabular-nums">
                  {new Intl.DateTimeFormat("en", {
                    weekday: "short",
                    hour: "numeric",
                    minute: "2-digit",
                    timeZone: city.zone,
                  }).format(when)}
                  <span
                    className={cn(
                      "w-[52px] rounded-full py-0.5 text-center text-[12px] font-semibold",
                      night ? "bg-ink text-paper" : "bg-tile text-muted",
                    )}
                  >
                    {night ? "Night" : "Day"}
                  </span>
                </dd>
              </div>
            );
          })}
      </dl>
    </div>
  );
}

const hex = (value: string) => {
  const text = value.trim().replace(/^#/, "");
  const full = text.length === 3 ? [...text].map((c) => c + c).join("") : text;
  return /^[0-9a-f]{6}$/i.test(full) ? `#${full.toLowerCase()}` : null;
};
/** WCAG relative luminance of a #rrggbb colour. */
const luminance = (colour: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(colour.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const Mark = ({ colour }: { colour: string }) => (
  <svg aria-hidden viewBox="130 200 770 600" className="h-7 w-auto" fill={colour}>
    <path d="M250 200H370L250 800H130ZM440 200H560L440 800H320ZM630 200L900 500L510 800Z" />
  </svg>
);

function ColourField({ name, value, onChange }: { name: string; value: string; onChange: (value: string) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={label}>
        {name}
      </label>
      <div className="mt-1.5 flex gap-2">
        <input
          type="color"
          aria-label={`${name}, picker`}
          value={hex(value) ?? "#000000"}
          onChange={(e) => onChange(e.target.value)}
          className={cn("h-11 w-12 shrink-0 cursor-pointer rounded-xl bg-paper p-1 shadow-outline", focusRing)}
        />
        <input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          autoComplete="off"
          className={cn(field, "mt-0 font-mono")}
        />
      </div>
    </div>
  );
}

function LogoContrast() {
  const [logo, setLogo] = useState("#ffffff");
  const [brand, setBrand] = useState("#f4590b");
  const [l, b] = [hex(logo), hex(brand)];
  const rows =
    l && b
      ? [
          { name: "Logo on brand colour", mark: l, ground: b },
          { name: "Brand colour on white", mark: b, ground: "#ffffff" },
          { name: "Brand colour on black", mark: b, ground: "#0a0a0a" },
          { name: "White on brand colour", mark: "#ffffff", ground: b },
        ]
      : [];
  return (
    <div className={panel}>
      <div className="grid gap-4 sm:grid-cols-2">
        <ColourField name="Logo colour" value={logo} onChange={setLogo} />
        <ColourField name="Brand colour" value={brand} onChange={setBrand} />
      </div>
      <div aria-live="polite" className="mt-5 grid gap-2.5 sm:grid-cols-2">
        {!rows.length && <p className="text-[15px] text-muted">Enter both colours as hex, like #f4590b.</p>}
        {rows.map((row) => {
          const ratio = contrast(row.mark, row.ground);
          return (
            <div key={row.name} className="overflow-hidden rounded-xl bg-paper shadow-outline">
              <div className="grid h-24 place-items-center" style={{ backgroundColor: row.ground }}>
                <Mark colour={row.mark} />
              </div>
              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-[14px]">
                <span className="text-muted">{row.name}</span>
                <span className="flex items-center gap-2 font-semibold tabular-nums">
                  {ratio.toFixed(1)}
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[12px] font-semibold",
                      ratio >= 3 ? "bg-brand text-white" : "bg-tile text-muted",
                    )}
                  >
                    {ratio >= 4.5 ? "Strong" : ratio >= 3 ? "Passes" : "Low"}
                  </span>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const all: Record<string, () => ReactNode> = {
  "utm-builder": UtmBuilder,
  "x-post-length": PostLength,
  "launch-video-check": VideoCheck,
  "share-preview": SharePreview,
  "thread-splitter": ThreadSplitter,
  "launch-time": LaunchTime,
  "logo-contrast": LogoContrast,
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
