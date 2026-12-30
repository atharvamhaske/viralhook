import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { cn } from "../lib/utils";
import { Arrow, ButtonLink } from "./Button";
import { gutter } from "./ui";

type Pro = {
  ready: boolean;
  product: { amount: number | null; currency: string | null } | null;
  early?: { slots: number; left: number; then: number } | null;
};

/** The paid skill, offered on the wall. The price comes from Dodo Payments through this site's API. */
export function ProBanner() {
  const [price, setPrice] = useState("");
  const [offer, setOffer] = useState("");
  useEffect(() => {
    api<Pro>("/api/pro").then(
      ({ product, early }) => {
        if (product?.amount == null || !product.currency) return;
        const { currency } = product;
        const money = (amount: number) =>
          new Intl.NumberFormat("en", {
            style: "currency",
            currency,
            minimumFractionDigits: amount % 100 ? 2 : 0,
          }).format(amount / 100);
        setPrice(money(product.amount));
        if (early && early.left > 0)
          setOffer(
            `${money(product.amount)} for the first ${early.slots} buyers, then ${money(early.then)}.${early.left < early.slots ? ` ${early.left} left.` : ""}`,
          );
      },
      () => undefined,
    );
  }, []);

  return (
    <section data-intro="fade" aria-labelledby="pro-title" className={cn("pb-24", gutter)}>
      <div className="mx-auto grid max-w-[1120px] items-center gap-x-10 gap-y-7 rounded-[24px] bg-ink p-6 text-paper shadow-device sm:p-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-brand">Pro</p>
          <h2
            id="pro-title"
            className="mt-2.5 text-[clamp(28px,3vw,40px)] font-semibold leading-[1.08] tracking-[-0.035em]"
          >
            The hook is free. Pro is the whole studio.
          </h2>
          <p className="mt-3 max-w-[480px] text-[17px] leading-[1.5] text-paper/65">
            Five skills for the rest of your launch: the full film, teasers, reels, blog covers and a logo.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
            <ButtonLink size="xl" href="/pro">
              Get all 5 skills{price && ` · ${price}`}
              <Arrow />
            </ButtonLink>
            <span className="text-[14px] text-paper/55">{offer || "Pay once. Yours to keep."}</span>
          </div>
        </div>
        <a
          href="/pro"
          aria-label="See the Pro sample film"
          className="block rounded-[16px] bg-paper/10 p-1.5 transition-transform duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.99] motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <img
            src="/pro/launch-video.jpg"
            alt="A frame from the 30-second gofunc launch film"
            width={1280}
            height={720}
            loading="lazy"
            decoding="async"
            className="aspect-video w-full rounded-[11px] object-cover"
          />
        </a>
      </div>
    </section>
  );
}
