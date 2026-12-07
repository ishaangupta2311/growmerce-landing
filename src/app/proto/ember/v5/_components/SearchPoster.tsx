"use client";

import { useMemo, type CSSProperties } from "react";
import { productThumb } from "@/components/proto/catalog";
import { search } from "@/components/proto/search-engine";
import { useDemoSearch } from "@/components/proto/useDemoSearch";
import { href } from "../../../../(site)/_components/data";
import { SearchIcon } from "../../../../(site)/_components/icons";
import { TextLink, money } from "../../../../(site)/_components/ui";
import { Line, Plate } from "./bits";
import { DEMOS } from "./copy";
import Poster, { usePosterLive } from "./Poster";
import c from "../v5.module.css";

const QUERIES = DEMOS.map((d) => d.q);
const TILT = [-2.5, 1.5, -1, 2.5];

/** Poster 2: Growsearch, shown working. The bar types four real searches by itself; a tab hands it over. */
export default function SearchPoster() {
  return (
    <Poster tone="red" className={c.gs} label="Growsearch">
      <Plate no="02" title="Growsearch" right="Live on Shopify" />
      <div className={c.gsIn}>
        <div className={c.gsHead}>
          <h2 className={`${c.cond} ${c.gsH}`}>
            <Line i={0}>Type it</Line>
            <Line i={1}>badly.</Line>
            <Line i={2}>Find it</Line>
            <Line i={3} className={c.accentOrange}>
              anyway.
            </Line>
          </h2>
          <p className={c.gsLede}>Growsearch is the search bar for your Shopify store. It gets typos, budgets and plain talk, and it never shows an empty page.</p>
          <TextLink href={href.growsearch}>See Growsearch</TextLink>
        </div>
        <Demo />
      </div>
    </Poster>
  );
}

function Demo() {
  const live = usePosterLive();
  const { state, submit } = useDemoSearch({ samples: QUERIES, log: false, paused: !live, dwell: 3400, typeSpeed: 38 });
  /* Until the first search lands, the first demo's products hold the row (dimmed), so nothing jumps. */
  const opening = useMemo(() => search(QUERIES[0]), []);
  const o = state.outcome;
  const cards = o ?? opening;
  const typing = state.phase === "typing";
  const shown = typing ? QUERIES.findIndex((q) => state.input.length > 0 && q.startsWith(state.input)) : o ? QUERIES.indexOf(o.query as (typeof QUERIES)[number]) : -1;
  const done = !typing && o ? DEMOS[QUERIES.indexOf(o.query as (typeof QUERIES)[number])] : undefined;

  return (
    <div className={c.demo}>
      <div className={c.demoBar}>
        <SearchIcon />
        <span className={c.demoQ}>
          {state.input || (o ? o.query : "")}
          {typing ? <i className={c.caret} aria-hidden /> : null}
        </span>
        {o && !typing ? (
          <b key={o.query} className={c.demoCount}>
            {o.products.length} found
          </b>
        ) : null}
      </div>

      <p className={c.demoDid} aria-live="polite">
        {done && state.phase === "ai" ? <span key={done.q}>{done.did}</span> : <span className={c.demoWait}>&nbsp;</span>}
      </p>

      <ul className={`${c.demoCards} ${typing || !o ? c.demoDim : ""}`}>
        {cards.products.slice(0, 4).map((p, i) => (
          <li key={`${cards.query}-${p.id}`} className={c.card} style={{ "--rot": `${TILT[i]}deg`, "--d": `${i * 70}ms` } as CSSProperties}>
            <div className={c.cardImg}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={productThumb(p.id)} alt="" loading="lazy" width={256} height={256} />
            </div>
            <span className={c.cardName}>{p.name}</span>
            <span className={c.cardPrice}>{money(p.price)}</span>
          </li>
        ))}
      </ul>

      <div className={c.tabs} role="group" aria-label="Try a search">
        {DEMOS.map((d, i) => (
          <button key={d.q} type="button" className={`${c.tab} ${shown === i ? c.tabOn : ""}`} aria-pressed={shown === i} onClick={() => submit(d.q)}>
            {d.tab}
          </button>
        ))}
      </div>
    </div>
  );
}
