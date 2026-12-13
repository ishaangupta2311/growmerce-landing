import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { productImage } from "@/components/proto/catalog";
import { search } from "@/components/proto/search-engine";
import { wooSale, type WooSale } from "@/lib/growsearch/woo-sale";
import { pageMetadata } from "@/lib/page-metadata";
import { serif } from "../../_components/fonts";
import { ArrowIcon, SearchIcon } from "../../_components/icons";
import { reelHref } from "../../_components/reel";
import { TextLink, money } from "../../_components/ui";
import { PLUSH, PillLink, Slate } from "../../_tools/bits";
import PlatformSwitch from "../../_tools/PlatformSwitch";
import Play from "../../_tools/Play";
import t from "../../_tools/tools.module.css";
import c from "./woo.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Growsearch for WooCommerce",
  description: "AI product search for WooCommerce. Shoppers search in their own words and ask questions about the results, in your own store.",
  path: "/growsearch/woocommerce",
});

/* Whether checkout is open, and the plans, come from the billing service. */
export const revalidate = 300;

/* The demo is the site's demo shop: the products are the engine's answer, and
   the reply is worked out from their prices. The question is the one the
   plugin's guide gives. */
const QUERY = "something warm for winter";
const FOUND = search(QUERY).products.slice(0, 3);
const CHEAPEST = FOUND.reduce((a, b) => (b.price < a.price ? b : a));

const STEPS = [
  { title: "Pick a plan", line: "Sign in with your email. Pay with PayPal." },
  { title: "Add the plugin", line: "Upload the ZIP in WordPress." },
  { title: "Paste your key", line: "Your catalogue syncs by itself." },
];

/* From the plugin's guide and the service's billing rules. */
const FACTS = ["One store per plan", "Monthly or yearly with PayPal", "Cancel any time", "Regular search always stays on"];

/** The way in: the plans when they can be bought, a person to ask while they can't. `said`: the title beside it already says so. */
function Way({ state, said = false }: { state: WooSale["state"]; said?: boolean }) {
  if (state === "soon")
    return (
      <>
        <PillLink href={reelHref.contact}>Contact us</PillLink>
        {said ? null : <p className={c.soon}>Checkout opens soon</p>}
      </>
    );
  return (
    <Link href={reelHref.wooAccount} prefetch={false} className={t.cta}>
      {state === "open" ? "Choose a plan" : "Plans and sign-in"}
      <ArrowIcon />
    </Link>
  );
}

export default async function GrowsearchWoo() {
  const { state, offers } = await wooSale();
  const monthly = offers.filter((o) => o.interval === "monthly");
  return (
    <div className={`${serif.variable} ${t.page}`}>
      {/* What it is */}
      <Play className={c.hero}>
        <div className={`${t.wrap} ${c.top}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={c.logo} src="/img/logos/logo-woocommerce.png" alt="WooCommerce" width={777} height={158} />
          <h1 className={`${t.h1} ${c.h} ${c.title}`}>
            Growsearch for your <em>Woo</em> store
          </h1>
          <p className={c.line}>Search that gets what shoppers mean.</p>
          <div className={c.ctas}>
            <Way state={state} />
            {monthly.length ? <TextLink href="#plans">See the price</TextLink> : null}
          </div>
        </div>
        <div className={c.stand} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={c.owner} src={`${PLUSH}/role/owner-thumbs-up.webp`} alt="" width={900} height={900} />
        </div>
      </Play>

      {/* Search, then ask */}
      <Play id="ask" className={`${t.scene} ${c.ask}`}>
        <div className={`${t.wrap} ${t.sceneIn}`}>
          <div className={t.copy}>
            <Slate n="01">In your store</Slate>
            <h2 className={`${t.h2} ${c.h}`}>
              They search. Then they <em>ask</em>.
            </h2>
            <p className={t.line}>Answers come from your own products.</p>
          </div>
          <div className={`${t.art} ${c.demo}`}>
            <p className={c.bar}>
              <SearchIcon />
              <span className={t.sr}>A shopper searches: </span>
              {QUERY}
            </p>
            <ul className={c.found}>
              {FOUND.map((p, i) => (
                <li key={p.id} style={{ "--k": i } as CSSProperties} data-pick={p === CHEAPEST ? "" : undefined}>
                  <span className={c.pic}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={productImage(p.id)} alt="" width={512} height={512} loading="lazy" />
                  </span>
                  <b>{p.name}</b>
                  <i>{money(p.price)}</i>
                </li>
              ))}
            </ul>
            <div className={c.chat}>
              <p className={c.says}>
                <span className={t.sr}>Then asks: </span>Which one costs less?
              </p>
              <p className={c.reply}>
                <span className={t.sr}>Growsearch answers: </span>The {CHEAPEST.name}, at {money(CHEAPEST.price)}.
              </p>
            </div>
          </div>
        </div>
      </Play>

      {/* Three steps */}
      <Play id="setup" className={c.setup}>
        <div className={`${t.wrap} ${c.setupIn}`}>
          <Slate n="02">Setup</Slate>
          <h2 className={`${t.h2} ${c.h} ${c.setupH}`}>
            Three steps. No <em>developer</em>.
          </h2>
          <ol className={c.steps}>
            {STEPS.map((s, i) => (
              <li key={s.title} style={{ "--k": i } as CSSProperties}>
                <span className={c.num} aria-hidden>
                  {i + 1}
                </span>
                <h3>{s.title}</h3>
                <p>{s.line}</p>
              </li>
            ))}
          </ol>
          <p className={c.needs}>Needs WordPress 6.5+, PHP 7.4+ and WooCommerce 8.2+.</p>
        </div>
      </Play>

      {/* The plans */}
      <Play id="plans" className={c.plans}>
        <div className={`${t.wrap} ${c.plansIn}`}>
          <PlatformSwitch on="woo" />
          <h2 className={`${t.h2} ${c.h} ${c.plansH}`}>
            {state === "soon" ? (
              <>
                WooCommerce plans open <em>soon</em>
              </>
            ) : (
              <>
                One flat number <em>per store</em>
              </>
            )}
          </h2>
          {monthly.length ? (
            <ul className={c.offers}>
              {monthly.map((o, i) => (
                <li key={o.code} style={{ "--k": i } as CSSProperties}>
                  <span className={c.plan}>{o.name}</span>
                  <span className={c.fig}>
                    <sup>$</sup>
                    {o.amount / 100}
                  </span>
                  <span className={c.per}>a month</span>
                  <span className={c.limit}>{o.monthlyLimit.toLocaleString("en-US")} AI requests</span>
                </li>
              ))}
            </ul>
          ) : null}
          <ul className={c.facts}>
            {FACTS.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          <div className={c.ctas}>
            <Way state={state} said />
          </div>
          <p className={c.small}>
            An AI request is one search or one question. The count restarts on the 1st of each month. There is no free trial: PayPal charges you when you approve.
          </p>
        </div>
      </Play>

      {/* The last frame */}
      <Play className={`${t.end} ${c.end}`}>
        <div className={`${t.wrap} ${t.endIn}`}>
          <h2 className={`${t.h2} ${c.h}`}>
            On Shopify <em>instead</em>?
          </h2>
          <div className={t.ctas}>
            <PillLink href={reelHref.growsearch}>Growsearch for Shopify</PillLink>
            {state === "soon" ? null : (
              <TextLink href={reelHref.wooAccount}>Manage your WooCommerce plan</TextLink>
            )}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={c.endIcon} src="/r2/ember/E-04gs.webp" alt="" loading="lazy" width={1254} height={1254} />
        </div>
      </Play>
    </div>
  );
}
