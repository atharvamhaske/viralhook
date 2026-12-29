import { Check, Download, Lock, Minus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Arrow, Button, ButtonLink } from "./components/Button";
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

const faqs = [
  {
    q: "What exactly do I get?",
    a: `${skills.length} zips, one per skill: ${skills.map((skill) => skill.name).join(", ")}. Each holds the skill's instructions plus its templates and scripts. You unzip them into your agent's skills folder.`,
  },
  {
    q: "What do I need to run them?",
    a: "A coding agent that can use skills. The film skills need Node or Python with uv, and FFmpeg; each skill says what it needs. Launch Video follows the emil-design-eng skill for motion, which is separate and not included. Monid Video needs your own Monid account, and Monid bills the footage it generates.",
  },
  {
    q: "Are the samples real?",
    a: "Yes. The three videos were made with the skills they sit on. The blog cover was drawn with the same method for a gofunc post, and the six logos ship inside the logo skill as examples. The Monid card has no sample because that footage is generated on a paid account.",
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
function useShop() {
  const { me } = useMe();
  const [pro, setPro] = useState<Pro>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [waiting, setWaiting] = useState(justPaid);
  const [asking, setAsking] = useState(false);
  const load = useCallback(
    () =>
      api<Pro>("/api/pro").then(
        (next) => (setPro(next), next),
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
  const price =
    pro?.product?.amount != null && pro.product.currency ? money(pro.product.amount, pro.product.currency) : "";

  /** Opens whatever stands between this person and Pro: the DM, the sign-in choice or the checkout. */
  const unlock = async () => {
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

  return { state, price, busy, error, unlock, asking, setAsking, providers: me?.providers ?? [] } as const;
}

/** The main buy button in each of its states: not on sale yet, signed out, ready to buy, confirming, owned. */
function GetPro({ shop, wide, onDark }: { shop: Shop; wide?: boolean; onDark?: boolean }) {
  const { state, price, busy, error, unlock } = shop;
  const width = wide ? "w-full" : "min-w-[190px]";
  const note = "mt-3 text-[14px] leading-[1.5] text-muted";
  const strong = onDark ? "primary" : "dark";

  if (state === "loading") return <Button size="xl" disabled className={cn(width, "opacity-60")} aria-busy />;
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
        variant={state === "signedOut" ? strong : "primary"}
        onClick={() => void unlock()}
        disabled={busy}
        className={cn(width, { "opacity-60": busy })}
      >
        {busy ? "Opening checkout" : `Get Pro${price && ` · ${price}`}`}
        {!busy && <Arrow />}
      </Button>
      <p role="alert" className={note}>
        {error ||
          (justPaid
            ? "The payment is not confirmed yet. Reload in a minute, or DM if it stays this way."
            : state === "signedOut"
              ? "Sign in first, so your downloads are always here. One payment, nothing renews."
              : "One payment. Secure checkout by Dodo Payments. Nothing renews.")}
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
  const tall = result.height > result.width;
  const media =
    result.type === "video" ? (
      <video
        controls
        playsInline
        preload="none"
        poster={result.poster}
        width={result.width}
        height={result.height}
        className={cn("bg-stage", tall ? "h-full w-auto" : "aspect-video w-full rounded-[12px]")}
      >
        <source src={result.src} type="video/mp4" />
      </video>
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
  return tall ? (
    <div className="flex aspect-video justify-center overflow-hidden rounded-[12px] bg-stage">{media}</div>
  ) : (
    media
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
        {skill.result && <p className="mt-4 text-[13px] text-faint">Shown above: {skill.caption}</p>}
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
              disabled={shop.state === "loading" || shop.state === "waiting" || shop.busy}
              className="w-full"
            >
              <Lock aria-hidden className="size-4 text-faint" />
              Unlock with Pro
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
            {skills.length} paid skills for everything around a launch: the full film, cinematic cuts, vertical reels,
            generated footage, blog covers and your logo. One payment unlocks all of them.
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
            Made with {hero.name}: {hero.caption}
          </figcaption>
        </figure>
      </section>

      <section id="skills" className={cn(section, "scroll-mt-20")}>
        <h2 className={heading}>What is included</h2>
        <p className={lede}>
          {skills.length} skills, each shown with something it made. Every one is locked until you have Pro, then each
          button becomes its download.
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
              <p className="mt-2 text-[15px] leading-[1.55] text-paper/65">
                Yours to keep. Sign in, pay once and download each skill here.
              </p>
            </div>
            <div className="[&_code]:bg-paper/10 [&_code]:text-paper [&_p]:text-paper/65">
              <GetPro shop={shop} wide onDark />
            </div>
          </div>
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
