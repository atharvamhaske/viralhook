import { Check, Download, Lock, Minus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Arrow, Button, ButtonLink } from "./components/Button";
import { Clip } from "./components/Clip";
import { Faq } from "./components/Faq";
import { GitHubMark, GoogleMark, mountPage, XMark } from "./components/Page";
import { Dialog, gutter } from "./components/ui";
import { site, sponsorship } from "./data";
import proJson from "./data/pro.json";
import { api, signIn, useMe, type Provider } from "./lib/api";
import { cn } from "./lib/utils";

type Pro = {
  /** False until the Dodo Payments keys are set on the Worker. */
  ready: boolean;
  product: { name: string; amount: number | null; currency: string | null } | null;
  /** Set while the early price is on: how many slots it has, how many are left, and both prices in cents. */
  early?: { slots: number; left: number; price: number; then: number } | null;
  owned: boolean;
};

const { skills } = proJson;
const section = "mx-auto max-w-[1120px] pt-20 sm:pt-28";
const heading = "text-[clamp(28px,3vw,40px)] font-semibold leading-[1.1] tracking-[-0.035em]";
const lede = "mt-3 max-w-[560px] text-[17px] leading-[1.5] text-muted";
const rise = "animate-rise motion-reduce:animate-none";
const justPaid = new URLSearchParams(location.search).has("paid");
const dm = `https://x.com/messages/compose?recipient_id=${sponsorship.contact.xUserId}&text=${encodeURIComponent("Hi, I want viralhook Pro.")}`;

const money = (amount: number, currency: string) =>
  new Intl.NumberFormat("en", { style: "currency", currency, minimumFractionDigits: amount % 100 ? 2 : 0 }).format(
    amount / 100,
  );

const compare = [
  { what: "Skills", free: "1: the 7-second hook", pro: `${skills.length}, listed above` },
  { what: "Films", free: "7 seconds", pro: "30 to 45 seconds, teasers, reels" },
  { what: "Sound", free: null, pro: "Soundtrack included" },
  { what: "Blog covers", free: null, pro: "Drawn as SVG" },
  { what: "Logo and brand kit", free: null, pro: "Built on a grid" },
  { what: "Price", free: "Free, open source", pro: "One payment" },
];

/** What a buyer has to have already, said before they pay. */
const needs = [
  "You need a coding agent that can use skills, such as Claude Code, Codex or Cursor.",
  "The film skills need Node or Python with uv, and FFmpeg. Each skill says which.",
  "Launch Film also follows emil-design-eng, a free skill you install yourself.",
];

const faqs = [
  {
    q: "What exactly do I get?",
    a: `${skills.length} zips, one per skill: ${skills.map((skill) => skill.name).join(", ")}. Each holds the skill's instructions plus its templates and scripts. You unzip them into your agent's skills folder.`,
  },
  {
    q: "What do I need to run them?",
    a: "A coding agent that can use skills. The film skills need Node or Python with uv, and FFmpeg; each skill says what it needs. Launch Film follows the emil-design-eng skill for motion, which is separate and not included.",
  },
  {
    q: "Are the samples real?",
    a: "Yes. The three videos were made with the skills they sit on. The lighthouse was drawn with Ink Covers, and the six logos ship inside Logo Kit as examples.",
  },
  {
    q: "Is it a subscription?",
    a: "No. It is one payment. Nothing renews.",
  },
  {
    q: "How does payment work?",
    a: "Checkout is handled by Dodo Payments. You sign in first so the purchase is tied to your account, and the downloads unlock on this page as soon as the payment is confirmed.",
  },
  {
    q: "Is the free skill going away?",
    a: "No. viral-hook-launch stays free and open source.",
  },
  {
    q: "Something went wrong with my purchase.",
    a: `Send a DM to @${site.xHandle} on X with the email you paid with.`,
  },
];

type Shop = ReturnType<typeof useShop>;

/** Everything the buy buttons share: what is on sale, whether this person owns it, and the one action that moves them forward. */
const SEEN = "viralhook-pro";
/** The price and offer from the last visit, shown at once while the current ones load. */
const lastSeen = (): Pro | undefined => {
  try {
    return JSON.parse(localStorage.getItem(SEEN) ?? "") as Pro;
  } catch {
    return undefined;
  }
};

function useShop() {
  const { me } = useMe();
  const [pro, setPro] = useState<Pro>();
  const [seen] = useState(lastSeen);
  const [wanted, setWanted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [waiting, setWaiting] = useState(justPaid);
  const [asking, setAsking] = useState(false);
  const load = useCallback(
    () =>
      api<Pro>("/api/pro").then(
        (next) => {
          setPro(next);
          try {
            localStorage.setItem(SEEN, JSON.stringify({ ...next, owned: false }));
          } catch {
            /* private mode: the price just loads fresh next time */
          }
          return next;
        },
        () => (setPro({ ready: false, product: null, owned: false }), null),
      ),
    [],
  );

  useEffect(() => {
    let tries = 0;
    let timer = 0;
    const check = async () => {
      const next = await load();
      if (justPaid && !next?.owned && ++tries < 8) timer = window.setTimeout(check, 2000);
      else setWaiting(false);
    };
    void check();
    return () => window.clearTimeout(timer);
  }, [load]);

  const state =
    !pro || !me
      ? "loading"
      : pro.owned
        ? "owned"
        : waiting
          ? "waiting"
          : !pro.ready
            ? "closed"
            : !me.user
              ? "signedOut"
              : "ready";
  const shown = pro ?? seen;
  const price =
    shown?.product?.amount != null && shown.product.currency ? money(shown.product.amount, shown.product.currency) : "";

  /** Opens whatever stands between this person and Pro: the DM, the sign-in choice or the checkout. */
  const unlock = async () => {
    if (state === "loading") return setWanted(true);
    setWanted(false);
    if (state === "closed") return void window.open(dm, "_blank", "noopener");
    if (state === "signedOut") return setAsking(true);
    if (state !== "ready") return;
    setBusy(true);
    setError("");
    try {
      const { url } = await api<{ url: string }>("/api/pro/checkout", {});
      location.assign(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
      setBusy(false);
    }
  };

  useEffect(() => {
    if (wanted && state !== "loading") void unlock();
  });

  const offer = shown?.early && shown.product?.currency ? shown.early : null;
  const currency = shown?.product?.currency ?? "USD";
  const early = offer && {
    slots: offer.slots,
    left: offer.left,
    then: money(offer.then, currency),
    on: offer.left > 0,
  };

  return {
    state,
    price,
    early,
    busy: busy || wanted,
    error,
    unlock,
    asking,
    setAsking,
    providers: me?.providers ?? [],
  } as const;
}

/** The main buy button in each of its states: not on sale yet, signed out, ready to buy, confirming, owned. */
function GetPro({ shop, wide, onDark }: { shop: Shop; wide?: boolean; onDark?: boolean }) {
  const { state, price, early, busy, error, unlock } = shop;
  const width = wide ? "w-full" : "min-w-[190px]";
  const note = "mt-3 text-[14px] leading-[1.5] text-muted";
  const strong = onDark ? "primary" : "dark";

  if (state === "owned")
    return (
      <div>
        <ButtonLink size="xl" href="#skills" className={width}>
          <Download aria-hidden className="size-4" />
          Download your skills
        </ButtonLink>
        <p className={note}>
          You have Pro. Unzip each skill into your agent's skills folder, for example{" "}
          <code className="rounded-md bg-tile px-1.5 py-0.5 font-mono text-[0.88em] text-ink">~/.agents/skills/</code>.
        </p>
      </div>
    );
  if (state === "waiting")
    return (
      <div>
        <Button size="xl" disabled className={cn(width, "opacity-60")}>
          Confirming your payment
        </Button>
        <p role="status" className={note}>
          This takes a few seconds.
        </p>
      </div>
    );
  if (state === "closed")
    return (
      <div>
        <Button size="xl" variant={strong} onClick={() => void unlock()} className={width}>
          <XMark className="size-3.5" />
          DM to get Pro
        </Button>
        <p className={note}>Checkout opens here soon. Until then it is sold by DM.</p>
      </div>
    );
  return (
    <div>
      <Button
        size="xl"
        variant={state === "ready" ? "primary" : strong}
        onClick={() => void unlock()}
        disabled={busy}
        className={cn(width, { "opacity-60": busy })}
      >
        {busy ? "Opening checkout" : `Get all ${skills.length} skills${price && ` · ${price}`}`}
        {!busy && <Arrow />}
      </Button>
      {early?.on && (
        <p className={cn("mt-3 text-[14px] font-medium leading-[1.5]", onDark ? "text-paper" : "text-ink")}>
          {price} for the first {early.slots} buyers, then {early.then}.
          {early.left < early.slots && <span className="text-brand"> {early.left} left.</span>}
        </p>
      )}
      <p role="alert" className={note}>
        {error ||
          (justPaid
            ? "The payment is not confirmed yet. Reload in a minute, or DM if it stays this way."
            : state !== "ready"
              ? "Sign in, pay once, download. Nothing renews."
              : "Pay once with Dodo Payments. Nothing renews.")}
      </p>
      <p className={note}>
        Want a refund? Ask before you download. For your own or your employer's products.{" "}
        <a href="/terms" className="underline underline-offset-2">
          Terms
        </a>
      </p>
    </div>
  );
}

/** Asks how to sign in, with the providers whose keys are set. Signing in returns to this page. */
function SignInDialog({ shop }: { shop: Shop }) {
  const [going, setGoing] = useState<Provider>();
  const marks = { github: GitHubMark, google: GoogleMark };
  const names = { github: "GitHub", google: "Google" };
  return (
    <Dialog
      open={shop.asking}
      onClose={() => shop.setAsking(false)}
      label="Sign in to get Pro"
      className="max-w-[400px]"
    >
      <div className="p-6 sm:p-7">
        <h2 className="text-[22px] font-semibold tracking-[-0.025em]">Sign in to get Pro</h2>
        <p className="mt-2 text-[15px] leading-[1.5] text-muted">
          Your purchase is tied to your account, so the downloads are here whenever you come back.
          {shop.price && ` Then it is ${shop.price}, once.`}
        </p>
        <div className="mt-5 grid gap-2.5">
          {shop.providers.map((provider) => {
            const Mark = marks[provider];
            return (
              <Button
                key={provider}
                size="xl"
                variant={provider === "github" ? "dark" : "secondary"}
                disabled={going !== undefined}
                onClick={() => {
                  setGoing(provider);
                  signIn(provider, "/pro").catch(() => setGoing(undefined));
                }}
                className={cn("w-full", { "opacity-60": going !== undefined && going !== provider })}
              >
                <Mark className="size-4" />
                Continue with {names[provider]}
              </Button>
            );
          })}
        </div>
      </div>
    </Dialog>
  );
}

type Skill = (typeof skills)[number];

function Result({ skill }: { skill: Skill }) {
  const { result } = skill;
  if (!result)
    return (
      <div className="grid aspect-video place-items-center rounded-[12px] bg-ink px-6 text-center text-[15px] leading-[1.5] text-paper/65">
        {skill.caption}
      </div>
    );
  return result.type === "video" ? (
    <Clip src={result.src} poster={result.poster} label={`${skill.name} sample`} />
  ) : (
    <img
      src={result.src}
      alt={result.alt}
      width={result.width}
      height={result.height}
      loading="lazy"
      decoding="async"
      className="aspect-video w-full rounded-[12px] object-cover"
    />
  );
}

/** One skill: what it made, what it does, and a button that is a lock until Pro is owned. */
function SkillCard({ skill, shop }: { skill: Skill; shop: Shop }) {
  const owned = shop.state === "owned";
  return (
    <li className="flex flex-col rounded-[18px] bg-tile p-1.5 shadow-track">
      <Result skill={skill} />
      <div className="mt-1.5 flex grow flex-col rounded-[12px] bg-paper p-5 shadow-outline">
        <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-brand">{skill.makes}</p>
        <h3 className="mt-1.5 text-[20px] font-semibold tracking-[-0.025em]">{skill.name}</h3>
        <p className="mt-2 text-[15px] leading-[1.55] text-muted">{skill.text}</p>
        <ul className="mt-4 grid gap-2 text-[15px]">
          {skill.points.map((point) => (
            <li key={point} className="flex gap-2.5">
              <Check aria-hidden className="mt-[3px] size-3.5 shrink-0 text-brand" strokeWidth={3.5} />
              {point}
            </li>
          ))}
        </ul>
        {skill.result && <p className="mt-4 text-[13px] text-faint">Above: {skill.caption}</p>}
        <div className="mt-auto pt-5">
          {owned ? (
            <ButtonLink variant="secondary" size="xl" href={`/api/pro/download?skill=${skill.id}`} className="w-full">
              <Download aria-hidden className="size-4" />
              Download {skill.name}
            </ButtonLink>
          ) : (
            <Button
              variant="secondary"
              size="xl"
              onClick={() => void shop.unlock()}
              disabled={shop.state === "waiting" || shop.busy}
              className="w-full"
            >
              <Lock aria-hidden className="size-4 text-faint" />
              Unlock all {skills.length}
              {shop.price && ` · ${shop.price}`}
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}

function ProPage() {
  const shop = useShop();
  const hero = skills[0];
  return (
    <main className={cn("pb-24", gutter)}>
      <section className="mx-auto grid max-w-[1120px] items-center gap-x-12 gap-y-10 pt-10 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div>
          <p className={cn(rise, "text-[13px] font-semibold uppercase tracking-[0.12em] text-brand")}>Pro</p>
          <h1
            className={cn(
              rise,
              "mt-3 text-[clamp(38px,5.4vw,68px)] font-semibold leading-[1.02] tracking-[-0.045em] [animation-delay:50ms]",
            )}
          >
            The hook is free. <span className="text-brand">Pro is the whole studio.</span>
          </h1>
          <p className={cn(rise, lede, "[animation-delay:100ms]")}>
            Five skills for the rest of your launch: the full film, teasers, reels, blog covers and a logo. Pay once,
            keep them.
          </p>
          <div className={cn(rise, "mt-6 [animation-delay:150ms]")}>
            <GetPro shop={shop} />
          </div>
        </div>
        <figure className={cn(rise, "[animation-delay:200ms]")}>
          <div className="rounded-[18px] bg-tile p-1.5 shadow-track">
            <Result skill={hero} />
          </div>
          <figcaption className="mt-2.5 text-[14px] text-faint">
            Made with {hero.name}. {hero.caption}
          </figcaption>
        </figure>
      </section>

      <section id="skills" className={cn(section, "scroll-mt-20")}>
        <h2 className={heading}>What is included</h2>
        <p className={lede}>
          Each skill is shown with something it made. Buy once and every button turns into a download.
        </p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((skill) => (
            <SkillCard key={skill.id} skill={skill} shop={shop} />
          ))}
        </ul>
      </section>

      <section className={section}>
        <h2 className={heading}>Free and Pro, side by side</h2>
        <div className="mt-8 grid gap-3 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="min-w-0 overflow-x-auto rounded-[18px] bg-tile p-1.5 shadow-track">
            <table className="w-full border-separate border-spacing-0 overflow-hidden rounded-[12px] bg-paper text-left text-[15px] shadow-outline">
              <thead>
                <tr className="text-[13px] text-faint">
                  <th scope="col" className="px-4 py-3 font-semibold">
                    <span className="sr-only">Feature</span>
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Free
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold text-brand">
                    Pro
                  </th>
                </tr>
              </thead>
              <tbody>
                {compare.map((row, i) => (
                  <tr key={row.what} className={i % 2 ? "" : "bg-tile/60"}>
                    <th scope="row" className="px-4 py-3 font-medium text-muted">
                      {row.what}
                    </th>
                    <td className="px-4 py-3 text-muted">
                      {row.free ?? (
                        <>
                          <Minus aria-hidden className="size-4 text-faint" />
                          <span className="sr-only">Not included</span>
                        </>
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      <span className="flex items-center gap-2">
                        <Check aria-hidden className="size-3.5 shrink-0 text-brand" strokeWidth={3.5} />
                        {row.pro}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col justify-between gap-8 rounded-[18px] bg-ink p-6 text-paper shadow-device sm:p-7">
            <div>
              <h3 className="text-[22px] font-semibold tracking-[-0.025em]">Get all {skills.length} skills</h3>
              <p className="mt-2 text-[15px] leading-[1.55] text-paper/65">Pay once. Yours to keep.</p>
            </div>
            <div className="[&_code]:bg-paper/10 [&_code]:text-paper [&_p]:text-paper/65">
              <GetPro shop={shop} wide onDark />
            </div>
          </div>
        </div>
        <div className="mt-3 rounded-[18px] bg-tile p-6 shadow-track sm:p-7">
          <h3 className="text-[18px] font-semibold tracking-[-0.02em]">Before you buy</h3>
          <ul className="mt-3 grid gap-2 text-[15px] leading-[1.55] text-muted">
            {needs.map((need) => (
              <li key={need} className="flex gap-2.5">
                <Check aria-hidden className="mt-[5px] size-3.5 shrink-0 text-brand" strokeWidth={3.5} />
                {need}
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-4 text-[14px] text-faint">
          Want the free one first?{" "}
          <a href="/#make" className="rounded-sm font-medium text-ink transition-colors duration-150 hover:text-brand">
            Install viral-hook-launch
          </a>
          .
        </p>
      </section>

      <section className="mx-auto max-w-[760px] pt-20 sm:pt-28">
        <h2 className={heading}>Questions</h2>
        <div className="mt-8">
          <Faq items={faqs} />
        </div>
      </section>
      <SignInDialog shop={shop} />
    </main>
  );
}

mountPage(<ProPage />);
