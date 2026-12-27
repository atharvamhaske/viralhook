import { useEffect, useRef, useState } from "react";
import { Bookmark, Check, Heart, MessageCircle, Minus, Repeat2, Share } from "lucide-react";
import { Arrow, ButtonLink, focusRing } from "./components/Button";
import { Faq } from "./components/Faq";
import { mountPage, XMark } from "./components/Page";
import { SponsorRow } from "./components/SponsorRow";
import { gutter } from "./components/ui";
import { site as skill, sponsorship, totalViews, videos } from "./data";
import { useStars } from "./lib/hooks";
import { cn, compact } from "./lib/utils";

const { contact, launchPost, tiers, statsNote, followers, starsNote } = sponsorship;
const forSite = new URLSearchParams(location.search).get("site")?.trim().slice(0, 120);
const dm = (text: string) =>
  `https://x.com/messages/compose?recipient_id=${contact.xUserId}&text=${encodeURIComponent(text)}`;
const section = "mx-auto max-w-[1120px] pt-20 sm:pt-28";
const heading = "text-[clamp(28px,3vw,40px)] font-semibold leading-[1.1] tracking-[-0.035em]";
const lede = "mt-3 max-w-[560px] text-[17px] leading-[1.5] text-muted";
const rise = "animate-rise motion-reduce:animate-none";
const after = [
  "",
  "[animation-delay:50ms]",
  "[animation-delay:100ms]",
  "[animation-delay:150ms]",
  "[animation-delay:200ms]",
  "[animation-delay:250ms]",
  "[animation-delay:300ms]",
];

/** True once the element has scrolled into view, so an entrance plays when it can be seen. */
function useSeen<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -80px" },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return { ref, seen };
}

/** The launch post, laid out the way X shows a post, from numbers read off X. It links to the real one. */
function LaunchPost() {
  const film = videos.find((v) => v.id === launchPost.videoId)!;
  const actions = [
    { icon: MessageCircle, label: "replies", value: launchPost.replies },
    { icon: Repeat2, label: "reposts", value: launchPost.reposts },
    { icon: Heart, label: "likes", value: film.likes },
    { icon: Bookmark, label: "bookmarks", value: film.bookmarks },
  ];
  return (
    <a
      href={film.xPostUrl}
      target="_blank"
      rel="noopener"
      aria-label="Open the launch post on X"
      className={cn(
        "block w-full max-w-[500px] rounded-[16px] border border-[#CFD9DE] bg-white p-4 font-[system-ui] text-[#0F1419]",
        "transition-[transform,background-color] duration-150 ease-out hover:bg-[#F7F9F9] active:scale-[0.985] motion-reduce:transition-none motion-reduce:active:scale-100",
        focusRing,
      )}
    >
      <div className="flex items-center gap-2.5">
        <img src={`/avatars/${film.xHandle}.jpg`} alt="" className="size-10 rounded-full object-cover" />
        <p className="min-w-0 grow text-[15px] leading-5">
          <span className="block font-bold">{film.creatorName}</span>
          <span className="block text-[#536471]">@{film.xHandle}</span>
        </p>
        <XMark className="size-[22px]" />
      </div>
      <p className="mt-3 whitespace-pre-line text-[17px] leading-6">
        {launchPost.text}
        {"\n\n"}
        <span className="text-[#1D9BF0]">{launchPost.link}</span>
      </p>
      <span className="relative mt-3 block overflow-hidden rounded-[16px] border border-[#CFD9DE]">
        <img src={film.posterUrl} alt="" className="aspect-video w-full object-cover" />
        <span className="absolute bottom-3 left-3 rounded bg-black/75 px-1 text-[13px] leading-4 text-white">
          {film.duration}
        </span>
      </span>
      <p className="mt-3 text-[15px] leading-5 text-[#536471]">
        {launchPost.date} · <span className="font-bold text-[#0F1419]">{compact(film.views ?? 0)}</span> Views
      </p>
      <dl className="mt-3 flex justify-between border-t border-[#EFF3F4] pt-3 text-[13px] text-[#536471]">
        {actions.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-center gap-1.5">
            <Icon aria-hidden className="size-[18px]" />
            <dt className="sr-only">{label}</dt>
            <dd className="tabular-nums">{compact(value ?? 0)}</dd>
          </div>
        ))}
        <Share aria-hidden className="size-[18px]" />
      </dl>
    </a>
  );
}

function Plans() {
  const { ref, seen } = useSeen<HTMLUListElement>();
  return (
    <ul ref={ref} className="mt-9 grid gap-4 md:grid-cols-3">
      {tiers.map((tier, i) => {
        const top = i === 0;
        return (
          <li
            key={tier.id}
            className={cn("group/plan flex", seen ? [rise, after[i]] : "opacity-0 motion-reduce:opacity-100")}
          >
            <div
              className={cn(
                "relative flex grow flex-col rounded-[22px] p-6 transition-[transform,box-shadow] duration-200 ease-out",
                "group-hover/plan:-translate-y-1 motion-reduce:transition-none motion-reduce:group-hover/plan:translate-y-0",
                top ? "bg-ink text-paper shadow-device" : "bg-paper shadow-card group-hover/plan:shadow-card-hover",
              )}
            >
              {top && (
                <span className="absolute right-5 top-5 rounded-full bg-brand px-2.5 py-1 text-[12px] font-semibold text-white shadow-solid">
                  Most seen
                </span>
              )}
              <p
                className={cn(
                  "text-[12px] font-semibold uppercase tracking-[0.16em]",
                  top ? "text-paper/55" : "text-faint",
                )}
              >
                Rank {i + 1}
              </p>
              <h3 className="mt-1 text-[34px] font-semibold leading-[1.05] tracking-[-0.04em]">{tier.name}</h3>
              <p className={cn("mt-1.5 text-[15px]", top ? "text-paper/65" : "text-muted")}>
                {tier.price ?? "Price on request"}
              </p>
              <dl className="mb-7 mt-5 grid gap-px overflow-hidden rounded-[14px] text-[15px]">
                {tier.gets.map((get) => (
                  <div
                    key={get.where}
                    className={cn("flex items-center gap-3 px-3.5 py-2.5", top ? "bg-paper/[0.07]" : "bg-tile")}
                  >
                    <span
                      aria-hidden
                      className={cn("grid size-5 shrink-0 place-items-center rounded-full", {
                        "bg-brand text-white shadow-solid": get.what && top,
                        "bg-ink text-paper shadow-dark": get.what && !top,
                        "text-faint": !get.what,
                      })}
                    >
                      {get.what ? <Check className="size-3" strokeWidth={3.5} /> : <Minus className="size-3.5" />}
                    </span>
                    <dt className={top ? "text-paper/65" : "text-muted"}>{get.where}</dt>
                    <dd
                      className={cn("ml-auto text-right font-semibold tabular-nums", {
                        "font-normal opacity-50": !get.what,
                      })}
                    >
                      {get.what ?? "Not included"}
                    </dd>
                  </div>
                ))}
              </dl>
              <ButtonLink
                variant={top ? "primary" : "secondary"}
                size="xl"
                href={dm(`Hi, I want the ${tier.name} sponsor slot on viralhook${forSite ? ` for ${forSite}` : ""}.`)}
                target="_blank"
                rel="noopener"
                className="mt-auto w-full"
              >
                Claim {tier.name}
                <Arrow />
              </ButtonLink>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

const faqs = [
  {
    q: "Does a sponsor slot put my film on the wall?",
    a: `${tiers[0].name} and ${tiers[1].name} include a card on the wall, ahead of every free film. No film yet? The skill is free and makes one from your link in a single prompt.`,
  },
  {
    q: "Is it marked as sponsored?",
    a: "Yes. Sponsor films carry an orange Sponsor badge, and logos sit under a sponsors heading on the site and in the README.",
  },
  {
    q: "What do you need from me?",
    a: "Your logo as an SVG or a PNG at twice the plate size, your product name, a link, and the X post of your film if the plan has a card.",
  },
  {
    q: "How do price and length work?",
    a: "Both are agreed by DM before anything goes live, in writing. There is no checkout and nothing renews by itself.",
  },
  {
    q: "Can I change my logo or stop?",
    a: "Yes. Send a DM and the logo or film is swapped or taken down.",
  },
  {
    q: "How many people will see it?",
    a: "The numbers on this page are public counts from X and GitHub, read on the date shown. Site traffic is not published yet, so nothing here promises a number of visits.",
  },
];

function SponsorPage() {
  const stars = useStars(skill.repo, skill.stars);
  const stats = [
    { value: compact(totalViews), label: `views on X across ${videos.length} films` },
    { value: stars.toLocaleString("en-US"), label: `GitHub stars, live. ${starsNote}` },
    { value: followers, label: "followers on X" },
  ];
  return (
    <main className={cn("pb-24", gutter)}>
      <section className="mx-auto grid max-w-[1120px] items-center gap-x-12 gap-y-10 pt-10 sm:pt-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div>
          <h1 className={cn(rise, "text-[clamp(38px,5.4vw,68px)] font-semibold leading-[1.02] tracking-[-0.045em]")}>
            Put your product <span className="text-brand">first on the wall.</span>
          </h1>
          <p className={cn(rise, after[1], lede)}>
            Builders come here to copy a launch film and make their own. Sponsors lead the wall, the site and the GitHub
            README, always marked as sponsors.
          </p>
          <div className={cn(rise, after[2], "mt-6 flex flex-wrap gap-2.5")}>
            <ButtonLink size="xl" href="#plans">
              See the plans
              <Arrow />
            </ButtonLink>
            <ButtonLink
              variant="secondary"
              size="xl"
              href={dm(`Hi, a question about sponsoring viralhook${forSite ? ` for ${forSite}` : ""}.`)}
              target="_blank"
              rel="noopener"
            >
              <XMark className="size-4" />
              DM @{contact.xHandle}
            </ButtonLink>
          </div>
          <dl className="mt-9 grid gap-2.5 sm:grid-cols-3">
            {stats.map((s, i) => (
              <div
                key={s.label}
                className={cn(
                  rise,
                  after[i + 3],
                  "flex flex-col-reverse justify-end rounded-[16px] bg-tile px-4 py-3.5 shadow-track",
                )}
              >
                <dt className="text-[13px] leading-[1.4] text-muted">{s.label}</dt>
                <dd className="text-[30px] font-semibold leading-[1.2] tabular-nums tracking-[-0.03em]">{s.value}</dd>
              </div>
            ))}
          </dl>
          <p className={cn(rise, after[6], "mt-2.5 text-[13px] text-faint")}>
            X numbers {statsNote.replace("Read", "read")}.
          </p>
        </div>
        <div className={cn(rise, after[3], "flex justify-center lg:justify-end")}>
          <LaunchPost />
        </div>
      </section>

      <section id="plans" className={cn(section, "scroll-mt-20")}>
        <h2 className={heading}>Three ranks. Pick your spot.</h2>
        <p className={lede}>Every rank lists exactly what you get and at what size.</p>
        <Plans />
      </section>

      <div className="pt-20 sm:pt-28">
        <SponsorRow />
      </div>

      <section className="mx-auto max-w-[760px]">
        <h2 className={heading}>Questions</h2>
        <div className="mt-7">
          <Faq items={faqs} />
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[18px] bg-tile p-5 shadow-track">
          <p className="text-[16px] font-medium">Need something custom? Ask.</p>
          <div className="flex gap-2.5">
            <ButtonLink
              variant="secondary"
              href={dm("Hi, a question about sponsoring viralhook.")}
              target="_blank"
              rel="noopener"
            >
              DM on X
            </ButtonLink>
            <ButtonLink
              variant="secondary"
              href={`mailto:${contact.email}?subject=${encodeURIComponent("Sponsoring viralhook")}`}
            >
              Email
            </ButtonLink>
          </div>
        </div>
      </section>
    </main>
  );
}

mountPage(<SponsorPage />);
