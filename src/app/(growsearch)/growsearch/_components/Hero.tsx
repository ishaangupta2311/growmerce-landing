"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { PRODUCTS, productImage, productThumb } from "@/components/proto/catalog";
import { search } from "@/components/proto/search-engine";
import { useDemoSearch } from "@/components/proto/useDemoSearch";
import { useOnScreen } from "../../../(site)/_components/hooks";
import { ArrowIcon, SearchIcon } from "../../../(site)/_components/icons";
import { InstallPill, TextLink, WooPill, money } from "../../../(site)/_components/ui";
import { notes, segments } from "../../../(site)/_components/screen/reel";
import { Slate } from "../../../(site)/_tools/bits";
import { COST, HERO, HERO_QUERIES, SEARCHES } from "./copy";
import t from "../../../(site)/_tools/tools.module.css";
import g from "../growsearch.module.css";

/* The shelf is 8 across and 6 down. Each product keeps one slot for good; the
   step of 19 scatters the catalogue (which is written shelf by shelf) so a
   search pulls its answers from all over the wall. */
const COLS = 8;
const ROWS = 6;
const SLOT = PRODUCTS.map((_, i) => (i * 19 + 5) % (COLS * ROWS));
/* How many answers step out to the front row; any more light up in place. */
const FRONT = 3;
/* The hero's own answers get the sharper photo, since they are shown large. */
const SHARP = new Set(HERO_QUERIES.flatMap((q) => search(q).products.slice(0, FRONT).map((p) => p.id)));

/**
 * The opening shot: the whole shop on one wall, and one glass search bar in
 * the sun in front of it. The bar types real searches into the demo engine;
 * whatever the engine returns steps off the wall and lights up, and the rest
 * of the shelf dims and drifts back. Click the bar and it is yours.
 */
export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const onScreen = useOnScreen(ref, "80px");
  return (
    <section ref={ref} className={`${t.hero} ${g.hero}`} data-em-tone="bone" data-live={onScreen ? "on" : "off"}>
      <div className={t.heroLight} aria-hidden />
      <div className={t.heroIn}>
        <div className={`${t.heroCopy} ${g.heroCopy}`}>
          <Slate>
            Growsearch
          </Slate>
          <h1 className={t.h1}>
            Search That Understands What Shoppers <em>Mean</em>
          </h1>
          <p className={t.lede}>{HERO.line}</p>
          <div className={t.ctas}>
            <InstallPill tone="ink" />
            <WooPill />
            <TextLink href={`#${COST.id}`}>From $49 a month on Shopify</TextLink>
          </div>
          <p className={g.also}>{HERO.also}</p>
        </div>
      </div>
      <Shelf paused={!onScreen} />
      <div className={t.heroFoot}>
        <a href={`#${SEARCHES[0].id}`} className={t.cue}>
          <span>{HERO.cue}</span>
          <i aria-hidden>↓</i>
        </a>
      </div>
    </section>
  );
}

/* The typing state lives here so a keystroke re-renders the bar and the
   wall, never the headline beside them. */
function Shelf({ paused }: { paused: boolean }) {
  const { state, setInput, submit } = useDemoSearch({ samples: HERO_QUERIES, paused, log: false, dwell: 4200, typeSpeed: 58 });
  const input = useRef<HTMLInputElement>(null);
  const mine = !state.autoplay;
  useEffect(() => {
    if (mine) input.current?.focus({ preventScroll: true });
  }, [mine]);

  /* An answer is "up" from the moment the engine returns until the next search starts typing. */
  const o = state.phase === "native" || state.phase === "ai" ? state.outcome : null;
  const read = o && state.phase === "ai";
  const rank = new Map(o?.products.map((p, i) => [p.id, i]));
  const n = Math.min(o?.products.length ?? 0, FRONT);
  const fresh = o && o.query === state.input;

  return (
    <div className={g.stage} data-up={o ? "" : undefined}>
      <div className={g.wallBox} aria-hidden>
        <div className={g.wall} style={{ "--n": n } as CSSProperties}>
          {PRODUCTS.map((p, i) => {
            const r = rank.get(p.id);
            const s = !o ? "idle" : r === undefined ? "dim" : r < FRONT ? "front" : "lit";
            const c = SLOT[i] % COLS;
            return (
              <div key={p.id} className={g.tile} data-s={s} data-c={c} style={{ "--c": c, "--r": Math.floor(SLOT[i] / COLS), "--j": r ?? 0 } as CSSProperties}>
                <div className={g.tileIn}>
                  <span className={g.tileBack} />
                  <span className={g.tilePic}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={SHARP.has(p.id) ? productImage(p.id) : productThumb(p.id)} alt="" width={256} height={256} decoding="async" />
                  </span>
                  <span className={g.tileCap}>
                    <b>{p.name}</b>
                    <i>{money(p.price)}</i>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className={g.rig}>
        <form
          className={g.glass}
          data-mine={mine ? "" : undefined}
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          onClick={mine ? undefined : () => setInput("")}
        >
          <SearchIcon className={g.glassIcon} />
          {mine ? (
            <input ref={input} className={g.glassInput} value={state.input} onChange={(e) => setInput(e.target.value)} placeholder="Try “linen shirt not white”" aria-label="Search the demo shop" enterKeyHint="search" autoComplete="off" spellCheck={false} />
          ) : (
            <p className={g.glassQ}>
              <span className={t.sr}>A shopper types: {state.input}</span>
              <span aria-hidden>
                {fresh && read ? (
                  segments(o).map((seg) =>
                    seg.kind ? (
                      <span key={seg.start} className={g.mark} data-kind={seg.kind}>
                        {seg.text}
                      </span>
                    ) : (
                      seg.text
                    ),
                  )
                ) : (
                  state.input
                )}
                <i className={g.glassCaret} />
              </span>
            </p>
          )}
          <button className={g.glassGo} type={mine ? "submit" : "button"} aria-label={mine ? "Search" : "Type your own search"}>
            <ArrowIcon />
          </button>
        </form>

        <div className={g.reads} aria-hidden={!mine} aria-live={mine ? "polite" : undefined}>
          {o ? (
            <ul key={o.query} className={g.readList}>
              <li className={g.readN}>{o.recovery ? `${o.products.length} close matches` : `${o.products.length} found`}</li>
              {read
                ? notes(o).map((nt, k) => (
                    <li key={nt.label} style={{ animationDelay: `${k * 90}ms` }}>
                      <b>{nt.label}</b>
                      {nt.text}
                    </li>
                  ))
                : null}
            </ul>
          ) : (
            <p className={g.readWait}>
              {mine ? "Your turn. Type it your way." : "Live demo. Type your own."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
