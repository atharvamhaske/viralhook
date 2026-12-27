import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { prefersReducedMotion } from "../lib/hooks";
import { cn } from "../lib/utils";

const SEEN_KEY = "viralhook:intro";
const STEP = 150;
const HOLD = 220;
const FLY = 750;
const STAGGER = 45;
const IN_OUT = "cubic-bezier(0.77, 0, 0.175, 1)";
const OUT = "cubic-bezier(0.23, 1, 0.32, 1)";

const shouldPlay = () => {
  if (prefersReducedMotion() || new URLSearchParams(location.search).has("film")) return false;
  try {
    return sessionStorage.getItem(SEEN_KEY) === null;
  } catch {
    return false;
  }
};

/** The films land one on another in the middle of the screen, then each flies to its place on the wall. Any input skips it. */
export function Intro({ children }: { children: ReactNode }) {
  const [playing, setPlaying] = useState(shouldPlay);
  const page = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!playing || !page.current) return;
    window.scrollTo(0, 0);
    const [vw, vh] = [document.documentElement.clientWidth, window.innerHeight];
    const cards = [...page.current.querySelectorAll<HTMLElement>("[data-intro=film]")].slice(0, 8);
    const flyAt = cards.length * STEP + HOLD;
    const total = flyAt + FLY + cards.length * STAGGER;

    // The first film lands last, so it ends on top of the pile.
    const flights = cards.map((card, i) => {
      const turn = cards.length - 1 - i;
      const film = card.querySelector("[data-intro=frame]") ?? card;
      const [c, f] = [card.getBoundingClientRect(), film.getBoundingClientRect()];
      const scale = (vw < 640 ? vw * 0.78 : Math.min(vw * 0.6, (vh * 0.68 * 16) / 9)) / f.width;
      const x = vw / 2 - (c.left + c.width / 2) - scale * (f.left + f.width / 2 - c.left - c.width / 2);
      const y = vh / 2 - (c.top + c.height / 2) - scale * (f.top + f.height / 2 - c.top - c.height / 2);
      const centred = (by: number) => `translate(${x}px, ${y}px) scale(${scale * by})`;
      const leaves = (flyAt + i * STAGGER) / total;
      card.style.zIndex = String(10 + turn);
      const lands = [
        { opacity: 0, transform: centred(0.94) },
        { opacity: 0, transform: centred(0.94), offset: (turn * STEP) / total, easing: OUT },
        { opacity: 1, transform: centred(1), offset: (turn * STEP + 180) / total },
      ];
      // A film whose place is below the screen fades out of the pile instead of flying off the edge.
      const settles =
        c.top < vh
          ? [
              { opacity: 1, transform: centred(1), offset: leaves, easing: IN_OUT },
              { opacity: 1, transform: "none", offset: leaves + FLY / total },
              { opacity: 1, transform: "none" },
            ]
          : [
              { opacity: 1, transform: centred(1), offset: flyAt / total, easing: OUT },
              { opacity: 0, transform: centred(0.96), offset: (flyAt + 260) / total },
              { opacity: 0, transform: "none", offset: (flyAt + 261) / total },
              { opacity: 1, transform: "none" },
            ];
      return card.animate([...lands, ...settles], { duration: total, fill: "both" });
    });
    const fades = [...page.current.querySelectorAll("[data-intro=fade]")].map((el) =>
      el.animate([{ opacity: 0 }, { opacity: 1 }], { delay: flyAt + 320, duration: 500, easing: OUT, fill: "both" }),
    );
    const animations = [...flights, ...fades];
    animations.forEach((a) => a.pause());

    const end = () => {
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } finally {
        setPlaying(false);
      }
    };
    const posters = cards
      .flatMap((card) => [...card.querySelectorAll("img")])
      .map((img) => img.decode().catch(() => undefined));
    let live = true;
    void Promise.race([Promise.all(posters), new Promise((done) => setTimeout(done, 600))]).then(() => {
      if (!live) return;
      animations.forEach((a) => a.play());
      void Promise.all(animations.map((a) => a.finished)).then(end, () => undefined);
    });

    const skips = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    skips.forEach((type) => window.addEventListener(type, end, { passive: true }));
    return () => {
      live = false;
      skips.forEach((type) => window.removeEventListener(type, end));
      animations.forEach((a) => a.cancel());
      cards.forEach((card) => card.style.removeProperty("z-index"));
    };
  }, [playing]);

  return (
    <div ref={page} className={cn({ "[&_.animate-rise]:[animation:none]": playing })}>
      {children}
    </div>
  );
}
