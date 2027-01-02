import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import type { CSSProperties } from "react";
import { ChartNoAxesColumn, LifeBuoy, MessageCircle, Palette, RefreshCw, SpellCheck } from "lucide-react";
import { PRICING_FAQ } from "@/lib/faqs";
import { PLANS, PLAN_BENEFITS } from "@/lib/pricing-plans";
import { reelHref } from "../_components/reel";
import { InstallPill, TextLink, WooPill } from "../_components/ui";
import { serif } from "../_components/fonts";
import { Slate } from "../_tools/bits";
import ChoosePlan from "../_tools/ChoosePlan";
import Play from "../_tools/Play";
import { END, PRICE } from "../../(growsearch)/growsearch/_components/copy";
import t from "../_tools/tools.module.css";
import c from "./pricing.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Pricing",
  description:
    "Growsearch on Shopify and WooCommerce: one flat monthly number per store. Pick a plan, then where your store is.",
  path: "/pricing",
});

/* The glyph beside each benefit (PLAN_BENEFITS). */
const ICONS = { talk: MessageCircle, typo: SpellCheck, sync: RefreshCw, report: ChartNoAxesColumn, theme: Palette, help: LifeBuoy };

/* Growsearch's price, in the reel's daylight. One price on both platforms:
   a plan is picked first, then where the store is (ChoosePlan). The plans are the live page's own
   (lib/pricing-plans), the facts and the last line are the Growsearch page's,
   and the questions are the live pricing FAQ. */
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
                <ChoosePlan plan={p} className={c.buy} />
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
            <h2 className={`${t.h2} ${c.moreH}`}>Every Shopify plan includes</h2>
            <ul className={c.benefits}>
              {PLAN_BENEFITS.map((b, i) => {
                const Icon = ICONS[b.icon];
                return (
                  <li key={b.icon} className={c.benefit} style={{ "--k": i } as CSSProperties}>
                    <span className={c.glyph}>
                      <Icon aria-hidden />
                    </span>
                    {b.text}
                  </li>
                );
              })}
            </ul>
            <TextLink href={`${reelHref.help}#growsearch`} className={c.all}>
              See the details in Help
            </TextLink>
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
          <h2 className={t.h2}>{END.title}</h2>
          <div className={t.ctas}>
            <InstallPill tone="ink" />
            <WooPill />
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
