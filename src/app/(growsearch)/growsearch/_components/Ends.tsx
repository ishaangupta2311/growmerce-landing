import { CATEGORY_LABEL, PRODUCTS } from "@/components/proto/catalog";
import { search } from "@/components/proto/search-engine";
import { FEATURE_ROWS } from "@/lib/growsearch-features";
import { PLAN_GROUPS, PLANS } from "@/lib/pricing-plans";
import { InstallPill } from "../../../(site)/_components/ui";
import { PLUSH, REEL, Sibling, Slate } from "../../../(site)/_tools/bits";
import Play from "../../../(site)/_tools/Play";
import Price from "../../../(site)/_tools/Price";
import Analytics from "./Analytics";
import { COST, END, FEATURES, HERO_QUERIES, LEDGER, SEARCHES } from "./copy";
import t from "../../../(site)/_tools/tools.module.css";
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

/**
 * Every feature, as type: what shoppers get and what the owner sees (each a
 * name with its details in small lines), then what the catalogue and the
 * setup take care of. No cards; rules between the lines.
 */
export function Features() {
  const extra = PLAN_GROUPS.filter((pg) => pg.name === "Catalog understanding" || pg.name === "Setup and support");
  const group = (key: "feel" | "see") => (
    <section className={g.featGroup}>
      <h3 className={g.featGroupH}>{FEATURES[key].name}</h3>
      <p className={g.featGroupLine}>{FEATURES[key].line}</p>
      <ul className={g.featList}>
        {FEATURE_ROWS.filter((r) => r.group === key).map((r) => (
          <li key={r.title}>
            <b>{r.title}</b>
            <ul>
              {r.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
  return (
    <Play id={FEATURES.id} className={`${t.scene} ${g.feats}`}>
      <div className={t.wrap}>
        <div className={g.featsHead}>
          <Slate n="06">{FEATURES.name}</Slate>
          <h2 className={t.h2}>{FEATURES.title}</h2>
        </div>
        <div className={g.featCols}>
          {group("feel")}
          <div className={g.featSide}>
            {group("see")}
            {extra.map((pg) => (
              <section key={pg.name} className={g.featGroup}>
                <h3 className={g.featGroupH}>{pg.name}</h3>
                <ul className={`${g.featList} ${g.featPlain}`}>
                  {pg.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </div>
    </Play>
  );
}

/** The price: the three plans (the live plans, lib/pricing-plans). */
export function Cost() {
  const plans = PLANS.map((p) => ({ name: p.name, monthly: p.monthly, lines: [p.searches], featured: p.featured }));
  return <Price id={COST.id} n="07" name={COST.name} plans={plans} title={COST.title} facts={COST.facts} />;
}

/** The last frame: install, then the sibling tool and the way home. */
export function Close() {
  return (
    <Play className={`${t.end} ${g.end}`}>
      <div className={`${t.wrap} ${t.endIn}`}>
        <Slate>
          Growsearch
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
