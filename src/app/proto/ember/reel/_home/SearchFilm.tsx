"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { PRODUCTS, productThumb, type Product } from "@/components/proto/catalog";
import { IMG } from "../../_components/assets";
import { useReducedMotion } from "../../_components/hooks";
import { ArrowIcon, SearchIcon } from "../../_components/icons";
import { money } from "../../_components/ui";
import { useScene } from "../_tools/hooks";
import { LINKS, SEARCH_FILM as F } from "./copy";
import Player from "./Film";
import Shot from "./Shot";
import Slate from "./Slate";
import a from "./home.module.css";

const TYPE_MS = 48;
const LEAD_MS = 500;

/* What an ordinary keyword search hands back. These are staged failures (the
   whole point of the film), but every product is the demo catalogue's:
   - the coffee shelf, dearest first, with no idea what "under $50" means;
   - everything whose colour is white, because the query has "white" in it. */
type Hit = { p: Product; flag?: string };
const COFFEE: Hit[] = PRODUCTS.filter((p) => p.category === "coffee")
  .sort((x, y) => y.price - x.price)
  .slice(0, 4)
  .map((p) => ({ p, flag: p.price > F.budget ? `Over $${F.budget}` : undefined }));
const WHITE: Hit[] = PRODUCTS.filter((p) => p.colour === "white")
  .sort((x, y) => Number(y.category === "shirts") - Number(x.category === "shirts"))
  .slice(0, 4)
  .map((p) => ({ p, flag: "White" }));
const RESULTS: (Hit[] | null)[] = [null, COFFEE, WHITE];
const LABEL = ["", "Results for “coffee gear”", "Results for “white”"];

/**
 * Scene 03: Growsearch, by way of the problem it is for. The film is a
 * shopper typing the way people type, into an ordinary store search.
 *   0  a typo: "No results found"
 *   1  spelled right this time: things over the budget they gave
 *   2  "not white": white things
 *   3  the tab closes
 * It stops there. The search that gets it is on Growsearch's page.
 */
export default function SearchFilm() {
  const { ref, beat, loop, attrs } = useScene<HTMLElement>(F.beats, F.still);
  const reduced = useReducedMotion();
  const q = F.queries[beat] ?? "";

  /* The query is typed out at the start of each beat; a still frame shows it whole. */
  const id = `${loop}:${beat}`;
  const start = reduced ? q.length : 0;
  const [typed, setTyped] = useState({ id, n: start });
  if (typed.id !== id) setTyped({ id, n: start });
  const n = typed.id === id ? typed.n : start;
  const done = n >= q.length;
  const live = attrs["data-live"] === "on";
  useEffect(() => {
    if (done || !live) return;
    const t = window.setTimeout(() => setTyped((s) => (s.id === id ? { id, n: s.n + 1 } : s)), n === 0 ? LEAD_MS : TYPE_MS);
    return () => window.clearTimeout(t);
  }, [done, live, n, id]);

  const hits = RESULTS[beat] ?? null;
  return (
    <section ref={ref} id="sc-search" className={`${a.search} ${a.pfilm}`} data-em-tone="bone" {...attrs}>
      <div className={`${a.wrap} ${a.filmIn}`}>
        <Shot className={`${a.filmCopy} ${a.cut}`}>
          <Slate n="03" tag={F.status} live>
            The problem
          </Slate>
          <h2 className={a.tool}>
            <span className={a.toolIcon} data-kind="search">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={IMG.icons.search} alt="" width={384} height={384} loading="lazy" />
            </span>
            {F.name}
          </h2>
          <p className={a.problem}>
            Typed like a person. Search didn’t <em>get</em> it.
          </p>
          <div className={a.ctas}>
            <Link href={LINKS.growsearch} className={a.pill}>
              {F.cta}
              <ArrowIcon />
            </Link>
          </div>
        </Shot>

        <Player
          className={a.searchFilm}
          title="The problem · Take 1"
          url="yourstore.com/search"
          beats={F.beats}
          beat={beat}
          loop={loop}
          live={attrs["data-live"]}
          sub={done ? F.subs[beat] : ""}
          alt="A short film. A shopper types “cofee gear under $50” into a store's search and gets no results. They fix the spelling and get things over $50. They try “linen shirt not white” and get white things. They close the tab."
        >
          {beat < F.queries.length ? (
            <div className={a.srp}>
              <div className={a.srpBar}>
                <SearchIcon />
                <span>{q.slice(0, n)}</span>
                {done ? null : <i className={a.srpCaret} />}
              </div>
              {done && !hits ? (
                <div className={a.srpNone}>
                  <SearchIcon />
                  <b>No results found</b>
                  <span>Check the spelling or try another word.</span>
                </div>
              ) : null}
              {done && hits ? (
                <>
                  <p className={a.srpCount}>{LABEL[beat]}</p>
                  <ul key={beat} className={a.srpGrid}>
                    {hits.map(({ p, flag }, i) => (
                      <li key={p.id} style={{ "--i": i } as CSSProperties}>
                        <div className={a.srpImg}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={productThumb(p.id)} alt="" width={256} height={256} loading="lazy" />
                        </div>
                        <span className={a.srpName}>{p.name}</span>
                        <span className={a.srpPrice}>{money(p.price)}</span>
                        {flag ? <span className={a.srpFlag}>{flag}</span> : null}
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>
          ) : null}
        </Player>
      </div>
    </section>
  );
}
