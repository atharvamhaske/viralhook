import "@fontsource/open-runde/400.css";
import "@fontsource/open-runde/500.css";
import "@fontsource/open-runde/600.css";
import { StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { focusRing } from "./components/Button";
import { Footer } from "./components/Footer";
import { gutter, textLink, Wordmark } from "./components/ui";
import { site, sponsorship } from "./data";
import "./globals.css";
import { cn } from "./lib/utils";

const UPDATED = "29 December 2026";
const contact = (
  <>
    a DM to{" "}
    <a href={site.x} target="_blank" rel="noopener" className={cn(textLink, "font-medium text-ink")}>
      @{site.xHandle}
    </a>{" "}
    on X or an email to{" "}
    <a href={`mailto:${sponsorship.contact.email}`} className={cn(textLink, "font-medium text-ink")}>
      {sponsorship.contact.email}
    </a>
  </>
);

type Part = { title: string; body: ReactNode };

const terms: Part[] = [
  {
    title: "What this site is",
    body: "viralhook is a gallery of short launch films made with the open-source viral-hook-launch skill, with links to the skill and to each film's original post on X. Using the site means you accept these terms.",
  },
  {
    title: "The films",
    body: (
      <>
        Every film belongs to the person or company that made it. Names, logos and artwork inside a film belong to their
        owners. If a film of yours is here and you want it changed or removed, send {contact} and it comes down.
      </>
    ),
  },
  {
    title: "Submitting a film",
    body: "Submitting needs a sign-in. Submit only films you made or have the right to share. By submitting you allow viralhook to show the film, its cover frame, your X handle and profile picture, and the public counts from your post, and to remove them at any time.",
  },
  {
    title: "The skill",
    body: "The viral-hook-launch skill is free under the MIT licence, which is in its GitHub repository. That licence, not this page, governs the code.",
  },
  {
    title: "Pro",
    body: "Pro is a paid skill sold as a single payment, not a subscription. Payment is taken by Dodo Payments, which acts as the seller of record and handles tax and receipts. Buying gives you a download of the skill for your own use and your own or your employer's products; do not resell or republish the files. Because it is a digital download, ask about a refund before you download it, by the contact below.",
  },
  {
    title: "Sponsors",
    body: "Sponsor slots are agreed one by one by direct message. Price, length and placement are whatever both sides confirm in writing. Sponsored films and logos are marked as such. A sponsor's product is the sponsor's responsibility, not viralhook's.",
  },
  {
    title: "Flashing images",
    body: "The films open with fast cuts and flashes. Films on the wall start after that opening, and the player has a setting to skip it. If flashing images affect you, turn on reduced motion in your device settings, which stops the films from playing by themselves.",
  },
  {
    title: "No warranty",
    body: "The site and the skill are provided as they are, without warranty of any kind. View counts are read from X by hand and can be out of date. To the extent the law allows, viralhook is not liable for loss that comes from using the site, the skill or a linked site.",
  },
  { title: "Changes", body: "These terms can change. The date at the top shows the latest version." },
  { title: "Contact", body: <>Questions go by {contact}.</> },
];

const privacy: Part[] = [
  {
    title: "The short version",
    body: "You can watch every film without an account. An account exists only if you sign in to submit a film or buy Pro, and it uses one sign-in cookie. Page views are counted with Cloudflare Web Analytics, which uses no cookies. Links to Pro can carry a short tag that says where they were posted, and visits are counted by that tag with nothing about you added. There are no advertising scripts.",
  },
  {
    title: "What stays in your browser",
    body: "Films you save, the skip-flashing setting and a marker that the opening animation has played are kept in your browser's own storage. They never leave your device. Clearing site data removes them.",
  },
  {
    title: "What your browser sends",
    body: "The site is hosted on Cloudflare, which receives your IP address and browser details to deliver the pages, as any host does. The star count comes from this site, which asks GitHub for it; if that fails your browser asks GitHub's public API directly, and GitHub then receives the same kind of request data. The last count is kept in your browser's storage.",
  },
  {
    title: "If you sign in",
    body: "Signing in uses your GitHub account, or your Google account where that button is shown. The provider tells this site your name, email address and profile picture, plus your username on GitHub, and nothing else is requested. They are stored with the films you submit (the post link, website, product name, category and any note) in a Cloudflare D1 database, so you can see their status and the site owner can review them. A sign-in cookie keeps you signed in; it is not used for tracking. To have your account and submissions deleted, ask by the contact below.",
  },
  {
    title: "If you buy Pro",
    body: "Checkout happens on Dodo Payments, which collects your payment details; this site never sees your card. Dodo tells this site that a payment succeeded, with its id, amount, currency and the email you paid with. Those are stored in the same database, tied to your account, so the download stays available to you.",
  },
  {
    title: "Page views",
    body: "Cloudflare Web Analytics loads a small script that counts visits and page load times. It sets no cookies and does not follow you across sites.",
  },
  {
    title: "Links that leave the site",
    body: "The sponsor buttons open a direct message on X, or your email app, with a message filled in. Nothing is sent until you press send there. X, GitHub and the product sites have their own privacy policies.",
  },
  {
    title: "Creators shown on the wall",
    body: (
      <>
        Each card shows a film, its maker's X handle and profile picture, and public counts from the post. To have yours
        changed or removed, send {contact}.
      </>
    ),
  },
  { title: "Changes", body: "If this policy changes, the date at the top changes with it." },
  { title: "Contact", body: <>Questions go by {contact}.</> },
];

const pages = {
  terms: { title: "Terms of service", parts: terms },
  privacy: { title: "Privacy policy", parts: privacy },
};
const { title, parts } = pages[document.documentElement.dataset.page === "privacy" ? "privacy" : "terms"];

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <header className={cn("flex h-14 items-center justify-between", gutter)}>
      <a href="/" className={cn("rounded-md", focusRing)}>
        <Wordmark className="text-[19px]" />
      </a>
      <a href="/" className={cn(textLink, "text-[14px] font-medium text-muted")}>
        Back to the wall
      </a>
    </header>
    <main className={cn("mx-auto max-w-[680px] pb-24 pt-12", gutter)}>
      <h1 className="text-[clamp(34px,5vw,52px)] font-semibold leading-[1.05] tracking-[-0.045em]">{title}</h1>
      <p className="mt-3 text-[14px] text-faint">Last updated {UPDATED}</p>
      {parts.map((part) => (
        <section key={part.title} className="mt-9">
          <h2 className="text-[19px] font-semibold tracking-[-0.02em]">{part.title}</h2>
          <p className="mt-2 text-[16px] leading-[1.65] text-muted">{part.body}</p>
        </section>
      ))}
    </main>
    <Footer />
  </StrictMode>,
);
