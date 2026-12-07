import type { CSSProperties } from "react";
import { search } from "@/components/proto/search-engine";
import { PLANS } from "@/lib/pricing-plans";
import { InstallPill } from "../../../_components/ui";
import { logLine } from "../../../v3/_components/reel";
import { PLUSH, REEL, Sibling, Slate, Status } from "../../_tools/bits";
import Play from "../../_tools/Play";
import { COST, END, HERO_QUERIES, LEDGER, SEARCHES } from "./copy";
import t from "../../_tools/tools.module.css";
import g from "../growsearch.module.css";

/**
 * The cut to the other side of the counter: the same searches the reader
 * just watched, as the owner sees them. The rows are this page's own
 * searches run through the engine, so there is no sample data to label.
 */
export function Ledger() {
  const rows = [...HERO_QUERIES, ...SEARCHES.map((sc) => sc.query)].map((q) => ({ q, ...logLine(search(q)) }));
  return (
    <Play id={LEDGER.id} tone="ink" className={`${t.scene} ${t.cut} ${g.ledger}`}>
      <div className={`${t.wrap} ${t.sceneIn}`}>
        <div className={t.copy}>
          <Slate n="Cut to">Your side of the counter</Slate>
          <h2 className={t.h2}>{LEDGER.title}</h2>
          <p className={t.line}>{LEDGER.line}</p>
        </div>
        <div className={t.art}>
          <div className={g.log}>
            <div className={g.logTop}>
              <span>
                Search log
              </span>
              <span>The {rows.length} searches on this page</span>
            </div>
            <ol className={g.logRows}>
              {rows.map((r, i) => (
                <li key={r.q} className={`${g.logRow} ${r.gap ? g.logGap : ""}`} style={{ "--k": i } as CSSProperties}>
                  <span className={g.logQ}>{r.q}</span>
                  {r.tag ? <span className={g.logTag}>{r.tag}</span> : null}
                  <span className={g.logRes}>{r.result}</span>
                </li>
              ))}
            </ol>
          </div>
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
