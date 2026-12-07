"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { productThumb } from "@/components/proto/catalog";
import { search } from "@/components/proto/search-engine";
import { useOnScreen, useReducedMotion } from "../../../../(site)/_components/hooks";
import { SearchIcon } from "../../../../(site)/_components/icons";
import Reveal from "./Reveal";
import { SEARCHES } from "./copy";
import Folio from "./Folio";
import v from "../v4.module.css";

const DWELL = 5600;

/**
 * What you get: four real searches down the left like index tabs, and the
 * answer each one gets on a sheet of paper on the right. Every result comes
 * from the demo engine. It turns its own pages while on screen, until the
 * visitor picks one.
 */
export default function Shoppers() {
  const ref = useRef<HTMLElement>(null);
  const onScreen = useOnScreen(ref);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const outcomes = useMemo(() => SEARCHES.map((x) => search(x.query)), []);
  const turning = auto && onScreen && !reduced;

  useEffect(() => {
    if (!turning) return;
    const t = window.setInterval(() => setActive((i) => (i + 1) % SEARCHES.length), DWELL);
    return () => window.clearInterval(t);
  }, [turning]);

  const item = SEARCHES[active];
  const out = outcomes[active];
  const n = out.products.length;

  return (
    <section ref={ref} className={v.sec} data-em-tone="bone">
      <div className={v.wrap}>
        <Folio n="01" label="What you get" />
        <div className={v.spread}>
          <div className={v.spreadCopy}>
            <h2 className={v.h2}>
              They type it their way. <em>They still find it.</em>
            </h2>
            <p className={v.body}>Growsearch takes over your store&apos;s search box. Typos, budgets and plain sentences all lead to something you sell.</p>

            <div className={v.tabs} role="tablist" aria-label="Example searches">
              {SEARCHES.map((x, i) => (
                <button
                  key={x.key}
                  type="button"
                  role="tab"
                  id={`v4-tab-${x.key}`}
                  aria-selected={i === active}
                  aria-controls="v4-sheet"
                  className={`${v.tab} ${i === active ? v.tabOn : ""}`}
                  onClick={() => {
                    setAuto(false);
                    setActive(i);
                  }}
                >
                  <span className={v.tabK}>{x.label}</span>
                  <span className={v.tabQ}>&ldquo;{x.query}&rdquo;</span>
                  {i === active && turning ? <i key={`${active}-run`} className={v.tabRun} style={{ animationDuration: `${DWELL}ms` }} /> : null}
                </button>
              ))}
            </div>
          </div>

          <Reveal className={v.sheetWrap}>
            <div className={v.sheet} id="v4-sheet" role="tabpanel" aria-labelledby={`v4-tab-${item.key}`}>
              <div className={v.sheetTop}>
                <span>Your store&apos;s search</span>
                <span className={v.demoTag}>Demo store</span>
              </div>
              <div key={item.key} className={v.sheetBody}>
                <div className={`${v.bar} ${v.barBig}`}>
                  <SearchIcon />
                  <span>{out.query}</span>
                  <b>{n === 1 ? "1 result" : `${n} results`}</b>
                </div>
                <ul className={v.read} aria-label="What Growsearch understood">
                  {out.chips.map((c) => (
                    <li key={c.label} className={c.kind === "fix" || c.kind === "concept" || c.kind === "exclude" ? v.readHot : undefined}>
                      {c.label}
                    </li>
                  ))}
                </ul>
                <p className={v.say}>{out.message}</p>
                <ul className={v.goods}>
                  {out.products.slice(0, 4).map((p, i) => (
                    <li key={p.id} className={v.good} style={{ animationDelay: `${120 + i * 70}ms` }}>
                      <div className={v.tile}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={productThumb(p.id)} alt="" loading="lazy" width={256} height={256} />
                      </div>
                      <b>{p.name}</b>
                      <span>
                        {p.colour} · ${p.price}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <p key={`${item.key}-note`} className={v.margin}>
                {item.note}
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
