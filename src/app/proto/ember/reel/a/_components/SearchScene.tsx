"use client";

import { useRef, type CSSProperties } from "react";
import { productThumb } from "@/components/proto/catalog";
import type { SearchOutcome } from "@/components/proto/search-engine";
import { useDemoSearch } from "@/components/proto/useDemoSearch";
import { IMG } from "../../../_components/assets";
import { useOnScreen } from "../../../_components/hooks";
import { SearchIcon } from "../../../_components/icons";
import PhotoPhone from "../../../_components/PhotoPhone";
import { money, TextLink } from "../../../_components/ui";
import { notes } from "../../../v3/_components/reel";
import { LINKS, SEARCH_QUERIES } from "./copy";
import Shot from "./Shot";
import Slate from "./Slate";
import a from "../a.module.css";

/**
 * Scene 03: the same shopper, typing this time, and typing it wrong. The
 * phone runs the demo engine: it types a messy sentence, the shelf answers,
 * and the glass card says in plain words what was understood.
 */
export default function SearchScene() {
  return (
    <section id="sc-search" className={a.search} data-em-tone="bone">
      <div className={`${a.wrap} ${a.searchIn}`}>
        <TypingPhone />
        <Shot className={`${a.searchCopy} ${a.cut}`}>
          <Slate n="03" tag="Live" live>
            Growsearch
          </Slate>
          <h2 className={a.h2}>
            Typed wrong. <em>Found</em> anyway.
          </h2>
          <p className={a.body}>A search bar that reads typos, budgets and plain words.</p>
          <div className={a.ctas}>
            <TextLink href={LINKS.growsearch}>See Growsearch</TextLink>
          </div>
        </Shot>
      </div>
    </section>
  );
}

/* The typing state lives here so a keystroke re-renders the phone and its card only. */
function TypingPhone() {
  const ref = useRef<HTMLDivElement>(null);
  const live = useOnScreen(ref);
  const { state } = useDemoSearch({ samples: SEARCH_QUERIES, paused: !live, log: false, dwell: 3600 });
  const o = state.outcome;
  const typing = state.phase === "typing";
  const read = o && state.phase === "ai" ? notes(o) : [];
  const f = IMG.phoneFrame;
  return (
    <div ref={ref} className={a.searchShot} data-live={live ? "" : undefined}>
      <div className={a.searchGlow} aria-hidden />
      <PhotoPhone className={a.searchPhone} src={f.src} width={f.w} height={f.h} corners={f.corners} screen="#fff8ef" radius={46} screenWidth={300} alt="A phone searching an online store">
        <Screen outcome={o} input={state.input} typing={typing} />
      </PhotoPhone>
      <div className={a.heard} aria-hidden>
        <p className={a.heardK}>
          <i className={a.rec} />
          Understood
        </p>
        {read.length || (o && state.phase === "ai") ? (
          <ul key={o?.query} className={a.heardList}>
            {read.map((n, i) => (
              <li key={n.label} style={{ "--i": i } as CSSProperties}>
                <b>{n.label}</b>
                {n.text}
              </li>
            ))}
            <li style={{ "--i": read.length } as CSSProperties}>
              <b>Found</b>
              {o?.products.length} in stock
            </li>
          </ul>
        ) : (
          <p className={a.heardWait}>Reading…</p>
        )}
      </div>
    </div>
  );
}

/** The storefront search on the phone's screen, drawn from an engine outcome. */
function Screen({ outcome, input, typing }: { outcome: SearchOutcome | null; input: string; typing: boolean }) {
  return (
    <div className={a.scr} data-stale={typing ? "" : undefined}>
      <div className={a.scrBar}>
        <SearchIcon />
        <span>{input}</span>
        {typing ? <i className={a.scrCaret} aria-hidden /> : null}
      </div>
      {outcome ? (
        <>
          <p className={a.scrMsg}>{outcome.message}</p>
          <ul className={a.scrGrid}>
            {outcome.products.slice(0, 4).map((p, i) => (
              <li key={`${outcome.query}-${p.id}`} style={{ "--i": i } as CSSProperties}>
                <div className={a.scrImg}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={productThumb(p.id)} alt="" width={256} height={256} />
                </div>
                <span className={a.scrName}>{p.name}</span>
                <span className={a.scrPrice}>{money(p.price)}</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}
