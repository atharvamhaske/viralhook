import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { cn } from "../lib/utils";
import { Arrow, ButtonLink } from "./Button";
import { gutter } from "./ui";

type Pro = { ready: boolean; product: { amount: number | null; currency: string | null } | null };

/** The paid skill, offered on the wall. The price comes from Dodo Payments through this site's API. */
export function ProBanner() {
  const [price, setPrice] = useState("");
  useEffect(() => {
    api<Pro>("/api/pro").then(
      ({ product }) => {
        if (product?.amount == null || !product.currency) return;
        setPrice(
          new Intl.NumberFormat("en", {
            style: "currency",
            currency: product.currency,
            minimumFractionDigits: product.amount % 100 ? 2 : 0,
          }).format(product.amount / 100),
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
            The hook is free. Pro is the whole film.
          </h2>
          <p className="mt-3 max-w-[480px] text-[17px] leading-[1.5] text-paper/65">
            A paid skill for the full launch film: 30 to 45 seconds, your real product on screen, and a soundtrack
            written in code.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
            <ButtonLink size="xl" href="/pro">
              Get Pro{price && ` · ${price}`}
              <Arrow />
            </ButtonLink>
            <span className="text-[14px] text-paper/55">One payment. Checkout by Dodo Payments.</span>
          </div>
        </div>
        <a
          href="/pro"
          aria-label="See the Pro sample film"
          className="block rounded-[16px] bg-paper/10 p-1.5 transition-transform duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.99] motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <img
            src="/posters/pro-sample.jpg"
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
