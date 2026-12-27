import { useState } from "react";
import { categories, site } from "../data";
import { cn } from "../lib/utils";
import { Arrow, Button, CopyButton, focusRing } from "./Button";
import { Dialog } from "./ui";

const field = cn(
  "mt-1.5 h-11 w-full rounded-xl bg-paper shadow-outline px-3 text-[16px] text-ink transition-colors duration-150 placeholder:text-faint sm:text-[14px]",
  focusRing,
  "focus-visible:outline-offset-0",
);
const postPattern = "https://(www\\.)?(x|twitter)\\.com/\\w+/status/\\d+.*";

const empty = { post: "", product: "", url: "", name: "", category: categories[0] as string };

const toEntry = (f: typeof empty) => {
  const id =
    f.product
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "your-product";
  return JSON.stringify(
    {
      id,
      product: f.product.trim(),
      productUrl: f.url.trim(),
      creatorName: f.name.trim(),
      xHandle: f.post.match(/\.com\/(\w+)\/status/)?.[1] ?? "",
      xPostUrl: f.post.trim(),
      videoUrl: `/videos/${id}.mp4`,
      posterUrl: `/posters/${id}.jpg`,
      duration: "0:07",
      views: null,
      likes: null,
      bookmarks: null,
      categories: [f.category],
      date: new Date().toISOString().slice(0, 10),
      prompt: `make a viral hook launch video for ${f.url.trim()}`,
    },
    null,
    2,
  );
};

export function SubmitModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState(empty);
  const set = (key: keyof typeof empty) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));
  const entry = toEntry(form);

  const openIssue = () => {
    const params = new URLSearchParams({
      title: `Showcase: ${form.product.trim()}`,
      body: `${form.post.trim()}\n\n\`\`\`json\n${entry}\n\`\`\`\n\nDrag your hook.mp4 here:\n`,
    });
    window.open(`${site.repo}/issues/new?${params}`, "_blank", "noopener");
  };

  return (
    <Dialog open={open} onClose={onClose} label="Submit your video">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          openIssue();
        }}
        className="max-h-[calc(100dvh-26px)] overflow-y-auto p-6 sm:p-8"
      >
        <h2 className="pr-8 text-[28px] font-semibold leading-[1.15] tracking-[-0.03em]">Get your film listed</h2>
        <p className="mt-3 text-[14px] leading-[1.7] text-muted">
          This opens a filled-in GitHub issue. Attach your video there and post it.
        </p>
        <div className="mt-6 grid gap-4 text-[13px] font-medium sm:grid-cols-2">
          <label className="sm:col-span-2">
            Link to your X post
            <input
              required
              type="url"
              pattern={postPattern}
              title="A link to one post, like https://x.com/you/status/123"
              placeholder="https://x.com/you/status/123"
              value={form.post}
              onChange={set("post")}
              className={cn(field, "font-normal")}
            />
          </label>
          <label>
            Product
            <input
              required
              pattern=".*\S.*"
              title="Enter a name"
              value={form.product}
              onChange={set("product")}
              className={cn(field, "font-normal")}
            />
          </label>
          <label>
            Website
            <input
              required
              type="url"
              placeholder="https://your-site.com"
              value={form.url}
              onChange={set("url")}
              className={cn(field, "font-normal")}
            />
          </label>
          <label>
            Your name
            <input
              required
              pattern=".*\S.*"
              title="Enter a name"
              autoComplete="name"
              value={form.name}
              onChange={set("name")}
              className={cn(field, "font-normal")}
            />
          </label>
          <label>
            Category
            <select value={form.category} onChange={set("category")} className={cn(field, "font-normal")}>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-7 grid gap-2.5 sm:grid-cols-2">
          <Button type="submit">
            Open GitHub issue <Arrow />
          </Button>
          <CopyButton variant="secondary" text={entry} label="Copy JSON for a PR" />
        </div>
      </form>
    </Dialog>
  );
}
