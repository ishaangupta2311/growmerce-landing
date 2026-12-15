import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import type { CSSProperties } from "react";
import { PLAN_BUY_URL } from "@/components/proto/actions";
import { PRICING_FAQ } from "@/lib/faqs";
import { PLANS, PLAN_GROUPS } from "@/lib/pricing-plans";
import Link from "next/link";
import { ArrowIcon } from "../_components/icons";
import { reelHref } from "../_components/reel";
import { InstallPill, WooPill } from "../_components/ui";
import { serif } from "../_components/fonts";
import { Slate } from "../_tools/bits";
import Play from "../_tools/Play";
import { PRICE } from "../../(growsearch)/growsearch/_components/copy";
import t from "../_tools/tools.module.css";
import c from "./pricing.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Pricing",
  description:
    "Growsearch on Shopify: one flat monthly number per store. Every plan carries the whole product, and the tiers only change how much searching your shoppers do.",
  path: "/pricing",
});

/* What every plan carries: the live page's four groups (PLAN_GROUPS), each with its glyph and, in small type, what's in it. */
const GLYPHS: Record<string, string> = {
  "Search and discovery":
    "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm5 11.5 4.5 4.5",
  "Catalog understanding":
    "M12 3 3.5 7.5 12 12l8.5-4.5L12 3Zm-8.5 9L12 16.5l8.5-4.5M3.5 16.5 12 21l8.5-4.5",
  "Insights and reporting": "M4 20V10m5.3 10V4m5.4 16v-7M20 20V8",
  "Setup and support":
    "M12 3v4m0 10v4M3 12h4m10 0h4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z",
};

/* Growsearch's price, in the reel's daylight. The plans are the live
   page's own (lib/pricing-plans), the trial facts are the ones the
   Growsearch page shows, and the questions are the live pricing FAQ. */
export default function PricingReel() {
  return (
    <div className={`${serif.variable} ${t.page}`}>
      <Play className={c.plans}>
        <div className={`${t.wrap} ${c.plansIn}`}>
          <Slate>
            Growsearch
          </Slate>
          <h1 className={`${t.h2} ${c.h} ${c.plansH}`}>
            One flat monthly number <em>per store</em>
          </h1>
          {/* The plans below are Shopify's. A WooCommerce store is sent on to its own. */}
          <Link href={reelHref.wooAccount} prefetch={false} className={c.woo}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/logos/woo-bubble.svg" alt="" width={34} height={20} />
            <span>
              On WooCommerce? <b>Your plans are here</b>
            </span>
            <ArrowIcon />
          </Link>
          <ul className={c.cards}>
            {PLANS.map((p, i) => (
              <li
                key={p.name}
                className={c.card}
                data-top={p.featured ? "" : undefined}
                style={{ "--k": i } as CSSProperties}
              >
                <p className={c.cardTop}>
                  <span className={c.name}>{p.name}</span>
                  {p.featured ? (
                    <span className={c.tag}>Most picked</span>
                  ) : null}
                </p>
                <p className={c.price}>
                  <span className={c.num}>
                    <sup>$</sup>
                    {p.monthly}
                  </span>
                  <span className={c.per}>/ month</span>
                </p>
                <p className={c.year}>
                  or ${p.yearly.toLocaleString("en-US")} / year and save{" "}
                  {p.savePct}%
                </p>
                <p className={c.searches}>{p.searches}</p>
                <a
                  className={c.buy}
                  href={PLAN_BUY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Buy {p.name}
                  <ArrowIcon />
                </a>
              </li>
            ))}
          </ul>
          <ul className={c.facts}>
            {PRICE.facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      </Play>

      <Play className={c.more}>
        <div className={`${t.wrap} ${c.moreIn}`}>
          <div className={c.incl}>
            <h2 className={`${t.h2} ${c.moreH}`}>All plans include:</h2>
            <ul className={c.groups}>
              {PLAN_GROUPS.map((g, i) => (
                <li
                  key={g.name}
                  className={c.group}
                  style={{ "--k": i } as CSSProperties}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d={GLYPHS[g.name]} />
                  </svg>
                  <span className={c.groupBody}>
                    {g.name}
                    <ul className={c.items}>
                      {g.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className={c.faq}>
            {PRICING_FAQ.map((f) => (
              <details key={f.q} className={c.q}>
                <summary>
                  {f.q}
                  <i aria-hidden />
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Play>

      <Play className={`${t.end} ${c.end}`}>
        <div className={`${t.wrap} ${t.endIn}`}>
          <h2 className={t.h2}>Try it free for 14 days on Shopify.</h2>
          <div className={t.ctas}>
            <InstallPill tone="ink" />
            <WooPill label="WooCommerce plans" href={reelHref.wooAccount} />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={c.endIcon}
            src="/r2/ember/E-04gs.webp"
            alt=""
            loading="lazy"
            width={1254}
            height={1254}
          />
        </div>
      </Play>
    </div>
  );
}
