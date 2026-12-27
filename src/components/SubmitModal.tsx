import { useState } from "react";
import { categories, site, sponsorship } from "../data";
import { cn } from "../lib/utils";
import { Arrow, Button, ButtonLink, focusRing } from "./Button";
import { Select } from "./Select";
import { Dialog } from "./ui";

const field = cn(
  "mt-1.5 h-11 w-full rounded-xl bg-paper px-3 text-[16px] font-normal text-ink shadow-outline transition-colors duration-150 placeholder:text-faint sm:text-[14px]",
  focusRing,
  "focus-visible:outline-offset-0",
);
const postPattern = "https://(www\\.)?(x|twitter)\\.com/\\w+/status/\\d+.*";
const empty = { post: "", product: "", url: "", category: categories[0] as string };

const toMessage = (f: typeof empty) =>
  [
    "Film for the viralhook wall",
    `Post: ${f.post.trim()}`,
    `Product: ${f.product.trim()}`,
    `Site: ${f.url.trim()}`,
    `Category: ${f.category}`,
  ].join("\n");

export function SubmitModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState(empty);
  const set = (key: keyof typeof empty) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));
  const { contact } = sponsorship;
  const message = toMessage(form);

  return (
    <Dialog open={open} onClose={onClose} label="Submit your video">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          window.open(
            `https://x.com/messages/compose?recipient_id=${contact.xUserId}&text=${encodeURIComponent(message)}`,
            "_blank",
            "noopener",
          );
        }}
        className="max-h-[calc(100dvh-26px)] overflow-y-auto p-6 sm:p-8"
      >
        <h2 className="pr-8 text-[28px] font-semibold leading-[1.15] tracking-[-0.03em]">Get your film on the wall</h2>
        <p className="mt-2.5 text-[15px] leading-[1.55] text-muted">
          Post your film on X first. Then send the post here: it goes to{" "}
          <a href={site.x} target="_blank" rel="noopener" className="font-medium text-ink">
            @{site.xHandle}
          </a>{" "}
          as a ready-written DM, and the film is added by hand.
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
              className={field}
            />
          </label>
          <label className="sm:col-span-2">
            Website the film is for
            <input
              required
              type="url"
              placeholder="https://your-site.com"
              value={form.url}
              onChange={set("url")}
              className={field}
            />
          </label>
          <label>
            Product name
            <input
              required
              pattern=".*\S.*"
              title="Enter a name"
              value={form.product}
              onChange={set("product")}
              className={field}
            />
          </label>
          <Select
            label="Category"
            options={categories}
            value={form.category as (typeof categories)[number]}
            onChange={(category) => setForm((f) => ({ ...f, category }))}
          />
        </div>
        <div className="mt-7 grid gap-2.5 sm:grid-cols-[1.4fr_1fr]">
          <Button type="submit" size="xl">
            Send on X <Arrow />
          </Button>
          <ButtonLink
            variant="secondary"
            size="xl"
            href={`mailto:${contact.email}?subject=${encodeURIComponent("Film for the viralhook wall")}&body=${encodeURIComponent(message)}`}
          >
            Email it instead
          </ButtonLink>
        </div>
        <p className="mt-4 text-[13px] leading-[1.5] text-faint">
          Films made with the skill only. Yours stays yours, and it comes down whenever you ask.
        </p>
      </form>
    </Dialog>
  );
}
