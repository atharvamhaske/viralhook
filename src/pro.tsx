import { Check, Download, Minus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Arrow, Button, ButtonLink } from "./components/Button";
import { Faq } from "./components/Faq";
import { GitHubMark, mountPage, XMark } from "./components/Page";
import { gutter } from "./components/ui";
import { site, sponsorship } from "./data";
import { api, signIn, useMe } from "./lib/api";
import { cn } from "./lib/utils";

type Pro = {
  /** False until the Dodo Payments keys are set on the Worker. */
  ready: boolean;
  product: { name: string; amount: number | null; currency: string | null } | null;
  owned: boolean;
};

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

const inside = [
  {
    title: "A storyboard on a beat grid",
    text: "Hook, proof, reveal, features, value facts, outro. Every cut lands on a beat at 120 BPM, and one timeline drives both the picture and the sound.",
  },
  {
    title: "Your product, nothing invented",
    text: "Your own fonts, colours, logo and screenshots. If the product has a CLI, the film shows one real capture of it. Every line of copy comes from your site or README.",
  },
  {
    title: "A soundtrack written in code",
    text: "Kick, bass, pads, plucks and bells are synthesised by a script, so there is nothing to license. Energetic or soothing, set to about -14 LUFS for social feeds.",
  },
  {
    title: "Stills before the build",
    text: "The agent renders two or three different directions as stills first. You pick one, or a sequence, and it builds from that.",
  },
  {
    title: "A 4K master",
    text: "Laid out at 1920 x 1080 and rendered at twice that, 60 fps, with PNG frames so text stays sharp.",
  },
  {
    title: "It checks its own work",
    text: "A script reports codec, size, frame rate, length and loudness, and writes a frame sheet to read before the film is called done.",
  },
];

const compare = [
  { what: "Length", free: "7 seconds", pro: "30 to 45 seconds" },
  { what: "Made from", free: "One website link", pro: "Your site, repo and references" },
  { what: "Storyboard", free: "Fixed 30-scene cut", pro: "Written for your product" },
  { what: "Sound", free: null, pro: "Synthesised soundtrack" },
  { what: "Render", free: "1080p, 60 fps", pro: "4K master, 60 fps" },
  { what: "Price", free: "Free, open source", pro: "One payment" },
];

const faqs = [
  {
    q: "What exactly do I get?",
    a: "One zip with the launch-video skill: its instructions, three Remotion templates (motion, typed text, sound engine) and three scripts (reference study, colour sampling, verification). You unzip it into your agent's skills folder.",
  },
  {
    q: "What do I need to run it?",
    a: "A coding agent that can use skills, Node, ffmpeg and Remotion, which the skill installs in its own folder. For motion it follows the emil-design-eng skill, which is separate and not included.",
  },
  {
    q: "Is it a subscription?",
    a: "No. It is one payment. Nothing renews.",
  },
  {
    q: "How does payment work?",
    a: "Checkout is handled by Dodo Payments. You sign in with GitHub first so the purchase is tied to your account, and the download unlocks on this page as soon as the payment is confirmed.",
  },
  {
    q: "Is the free skill going away?",
    a: "No. viral-hook-launch stays free and open source. Pro is a different, longer kind of film.",
  },
  {
    q: "Something went wrong with my purchase.",
    a: `Send a DM to @${site.xHandle} on X with the email you paid with.`,
  },
];

/** The buy button in each of its states: not on sale yet, signed out, ready to buy, confirming, owned. */
function GetPro({ wide, onDark }: { wide?: boolean; onDark?: boolean }) {
  const { me } = useMe();
  const [pro, setPro] = useState<Pro>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [waiting, setWaiting] = useState(justPaid);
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

  const buy = async () => {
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

  const width = wide ? "w-full" : "min-w-[190px]";
  const price =
    pro?.product?.amount != null && pro.product.currency ? money(pro.product.amount, pro.product.currency) : "";
  const note = "mt-3 text-[14px] leading-[1.5] text-muted";

  if (!pro || !me) return <Button size="xl" disabled className={cn(width, "opacity-60")} aria-busy />;
  if (pro.owned)
    return (
      <div>
        <ButtonLink size="xl" href="/api/pro/download" className={width}>
          <Download aria-hidden className="size-4" />
          Download the skill
        </ButtonLink>
        <p className={note}>
          You have Pro. Unzip it into your agent's skills folder, for example{" "}
          <code className="rounded-md bg-tile px-1.5 py-0.5 font-mono text-[0.88em] text-ink">~/.agents/skills/</code>.
        </p>
      </div>
    );
  if (waiting)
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
  if (!pro.ready)
    return (
      <div>
        <ButtonLink
          size="xl"
          variant={onDark ? "primary" : "dark"}
          href={dm}
          target="_blank"
          rel="noopener"
          className={width}
        >
          <XMark className="size-3.5" />
          DM to get Pro
        </ButtonLink>
        <p className={note}>Checkout opens here soon. Until then it is sold by DM.</p>
      </div>
    );
  if (!me.user)
    return (
      <div>
        <Button
          size="xl"
          variant={onDark ? "primary" : "dark"}
          onClick={() => void signIn("github", "/pro")}
          className={width}
        >
          <GitHubMark className="size-4" />
          Sign in to get Pro{price && ` · ${price}`}
        </Button>
        <p className={note}>Signing in ties the purchase to your account, so the download is always here.</p>
      </div>
    );
  return (
    <div>
      <Button size="xl" onClick={() => void buy()} disabled={busy} className={cn(width, { "opacity-60": busy })}>
        {busy ? "Opening checkout" : `Get Pro${price && ` · ${price}`}`}
        {!busy && <Arrow />}
      </Button>
      <p role="alert" className={note}>
        {error ||
          (justPaid
            ? "The payment is not confirmed yet. Reload in a minute, or DM if it stays this way."
            : "One payment. Secure checkout by Dodo Payments. Nothing renews.")}
      </p>
    </div>
  );
}

function ProPage() {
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
            The hook is free. <span className="text-brand">This is the whole film.</span>
          </h1>
          <p className={cn(rise, lede, "[animation-delay:100ms]")}>
            The free skill makes a 7-second hook. Pro is the skill for the full launch film: 30 to 45 seconds, your real
            product on screen, and a soundtrack written in code.
          </p>
          <div className={cn(rise, "mt-6 [animation-delay:150ms]")}>
            <GetPro />
          </div>
        </div>
        <figure className={cn(rise, "[animation-delay:200ms]")}>
          <div className="rounded-[18px] bg-tile p-1.5 shadow-track">
            <video
              controls
              playsInline
              preload="none"
              poster="/posters/pro-sample.jpg"
              width={1920}
              height={1080}
              className="aspect-video w-full rounded-[12px] bg-stage"
            >
              <source src="/videos/pro-sample.mp4" type="video/mp4" />
            </video>
          </div>
          <figcaption className="mt-2.5 text-[14px] text-faint">
            Made with this skill: the 30-second launch film for gofunc.xyz. It has sound.
          </figcaption>
        </figure>
      </section>

      <section className={section}>
        <h2 className={heading}>What is in the skill</h2>
        <p className={lede}>Six things the agent does that the free skill does not.</p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {inside.map((item) => (
            <li key={item.title} className="rounded-[18px] bg-tile p-1.5 shadow-track">
              <div className="h-full rounded-[12px] bg-paper p-5 shadow-outline">
                <h3 className="text-[17px] font-semibold tracking-[-0.02em]">{item.title}</h3>
                <p className="mt-2 text-[15px] leading-[1.55] text-muted">{item.text}</p>
              </div>
            </li>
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
              <h3 className="text-[22px] font-semibold tracking-[-0.025em]">Get the skill</h3>
              <p className="mt-2 text-[15px] leading-[1.55] text-paper/65">
                One zip, yours to keep. Sign in, pay once and download it here.
              </p>
            </div>
            <div className="[&_code]:bg-paper/10 [&_code]:text-paper [&_p]:text-paper/65">
              <GetPro wide onDark />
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
    </main>
  );
}

mountPage(<ProPage />);
