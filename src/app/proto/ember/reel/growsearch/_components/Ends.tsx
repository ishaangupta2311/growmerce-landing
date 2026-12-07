import type { CSSProperties } from "react";
import { CATEGORY_LABEL, PRODUCTS } from "@/components/proto/catalog";
import { search } from "@/components/proto/search-engine";
import { PLANS } from "@/lib/pricing-plans";
import { InstallPill } from "../../../_components/ui";
import { PLUSH, REEL, Sibling, Slate, Status } from "../../_tools/bits";
import Play from "../../_tools/Play";
import Analytics from "./Analytics";
import { COST, END, HERO_QUERIES, LEDGER, SEARCHES } from "./copy";
import t from "../../_tools/tools.module.css";
import g from "../growsearch.module.css";

/**
 * The cut to the other side of the counter: what the owner sees. The window
 * is the app's four analytics pages; its searches are this page's own, run
 * through the engine here, so which found nothing, how many results each
 * got, what came first and the budgets shoppers typed are all real.
 */
export function Ledger() {
  const rows = [...HERO_QUERIES, ...SEARCHES.map((sc) => sc.query)].map((q) => {
    const o = search(q);
    const first = o.products[0];
    return { q, found: o.products.length, gap: Boolean(o.recovery), topic: first ? CATEGORY_LABEL[first.category] : "Other", first: first?.name ?? "" };
  });
  /* Shopper budgets: each price a search on this page named, and how many of the catalogue's products cost at most that. */
  const prices = [...new Set(rows.flatMap((r) => [...r.q.matchAll(/\$(\d+)/g)].map((m) => Number(m[1]))))].sort((x, y) => x - y);
  const top = Math.ceil((Math.max(...prices, 0) * 1.25) / 10) * 10;
  const ladder = Array.from({ length: top + 1 }, (_, p) => PRODUCTS.filter((x) => x.price <= p).length);
  const budgets = prices.map((price) => ({ price, fits: ladder[price] }));
  return (
    <Play id={LEDGER.id} tone="ink" className={`${t.scene} ${t.cut} ${g.ledger}`}>
      <div className={`${t.wrap} ${t.sceneIn}`}>
        <div className={t.copy}>
          <Slate n="Cut to">Your side of the counter</Slate>
          <h2 className={t.h2}>{LEDGER.title}</h2>
          <p className={t.line}>{LEDGER.line}</p>
        </div>
        <div className={t.art}>
          <Analytics rows={rows} budgets={budgets} ladder={ladder} products={PRODUCTS.length} />
        </div>
      </div>
    </Play>
  );
}

/** The price: the three plans, as big as the page goes (the live plans, lib/pricing-plans). */
export function Cost() {
  return (
    <Play id={COST.id} className={`${t.scene} ${g.cost}`}>
      <div className={`${t.wrap} ${g.costIn}`}>
        <Slate n="06">{COST.name}</Slate>
        <ul className={g.plans}>
          {PLANS.map((p, i) => (
            <li key={p.name} className={g.plan} data-top={p.featured ? "" : undefined} style={{ "--k": i } as CSSProperties}>
              <span className={g.planName}>
                {p.name}
                {p.featured ? <i>Most picked</i> : null}
              </span>
              <span className={g.figNum}>
                <sup>$</sup>
                {p.monthly}
              </span>
              <span className={g.planPer}>a month</span>
              <span className={g.planSearches}>{p.searches}</span>
            </li>
          ))}
        </ul>
        <h2 className={t.h2}>{COST.title}</h2>
        <ul className={g.facts}>
          {COST.facts.map((f, i) => (
            <li key={f} style={{ "--k": i } as CSSProperties}>
              {f}
            </li>
          ))}
        </ul>
      </div>
    </Play>
  );
}

/** The last frame: install, then the sibling tool and the way home. */
export function Close() {
  return (
    <Play className={`${t.end} ${g.end}`}>
      <div className={`${t.wrap} ${t.endIn}`}>
        <Slate>
          Growsearch <Status live>Live on Shopify</Status>
        </Slate>
        <h2 className={t.h2}>{END.title}</h2>
        <div className={t.ctas}>
          <InstallPill tone="ink" />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={g.endIcon} src="/r2/ember/E-04gs.webp" alt="" loading="lazy" width={1254} height={1254} />
      </div>
      <div className={t.wrap}>
        <Sibling
          to={REEL.agent}
          name="Growmerce Agent"
          status="Launching soon"
          line="The shop assistant shoppers talk to."
          art={
            // eslint-disable-next-line @next/next/no-img-element
            <img className={g.sibPlush} src={`${PLUSH}/e-happy.webp`} alt="" loading="lazy" width={900} height={900} />
          }
        />
      </div>
    </Play>
  );
}
