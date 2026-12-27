import sponsorsJson from "./sponsors.json";
import videosJson from "./videos.json";

export const categories = ["DevTools", "AI", "SaaS", "Portfolio"] as const;
export type Category = (typeof categories)[number];

export type Video = {
  id: string;
  product: string;
  productUrl: string;
  creatorName: string;
  xHandle: string;
  xPostUrl: string;
  videoUrl: string;
  previewUrl?: string;
  posterUrl: string;
  duration: string;
  views: number | null;
  likes: number | null;
  bookmarks: number | null;
  categories: string[];
  date: string;
  prompt: string;
  hasSound?: boolean;
};

export type Sponsor = { name: string; tagline: string; url: string; logoUrl?: string; cta?: string };

type Sponsors = {
  contact: { xHandle: string; email: string };
  topSponsor: Sponsor | null;
  gridPartner: Sponsor | null;
  gridPosition: number;
  slots: { name: string; detail: string; price: string | null }[];
  stats: { label: string; value: string }[];
  statsNote: string;
};

export const videos = videosJson as Video[];
export const sponsors = sponsorsJson as Sponsors;
export const totalViews = videos.reduce((sum, v) => sum + (v.views ?? 0), 0);

export const site = {
  repo: "https://github.com/atharvamhaske/viral-hook-launch",
  install: "npx skills add atharvamhaske/viral-hook-launch",
  prompt: "make a viral hook launch video for https://your-site.com",
  x: "https://x.com/AtharvaXDevs",
  xHandle: "AtharvaXDevs",
};

/** The cuts are slow enough to watch without strobing from here on. */
export const FLASH_END = 2.4;
