import sponsorsJson from "./sponsors.json";
import videosJson from "./videos.json";

export const categories = ["DevTools", "AI", "SaaS", "Apps", "Portfolio"] as const;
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

export type TierId = "diamond" | "gold" | "silver";

export type Sponsor = {
  tier: TierId;
  name: string;
  /** The rest of the wordmark, shown fainter, like ".xyz". */
  nameSuffix?: string;
  /** The typeface of the sponsor's own wordmark. Open Runde when left out. */
  nameFont?: "geist-pixel";
  url: string;
  logoUrl?: string;
  cta?: string;
  /** The id of the sponsor's film in videos.json. Sponsor films lead the wall, in the order sponsors are listed. */
  videoId?: string;
};

type Sponsors = {
  contact: { xHandle: string; xUserId: string; email: string };
  followers: string;
  starsNote: string;
  statsNote: string;
  launchPost: { videoId: string; text: string; link: string; date: string; replies: number; reposts: number };
  /** `gets` lists the same placements for every tier; `what` is null where the tier does not include one. */
  tiers: { id: TierId; name: string; price: string | null; gets: { where: string; what: string | null }[] }[];
  sponsors: Sponsor[];
};

export const videos = videosJson as Video[];
export const sponsorship = sponsorsJson as Sponsors;
export const goldSponsor = sponsorship.sponsors.find((s) => s.tier === "gold" && !s.videoId);
export const pinnedFilmIds = sponsorship.sponsors.flatMap((s) => s.videoId ?? []);
/** Lower comes first; films without a sponsor all share the last place. */
export const pinRank = (id: string) => pinnedFilmIds.indexOf(id) + 1 || pinnedFilmIds.length + 1;
export const totalViews = videos.reduce((sum, v) => sum + (v.views ?? 0), 0);

export const site = {
  repo: "https://github.com/atharvamhaske/viral-hook-launch",
  install: "npx skills add atharvamhaske/viral-hook-launch",
  prompt: "make a viral hook launch video for https://your-site.com",
  x: "https://x.com/AtharvaXDevs",
  xHandle: "AtharvaXDevs",
  /** Shown until the live count arrives from GitHub. Read on 27 Dec 2026. */
  stars: 316,
};

/** The cuts are slow enough to watch without strobing from here on. */
export const FLASH_END = 2.4;
