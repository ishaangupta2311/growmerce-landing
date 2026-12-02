"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { PRODUCTS, productThumb, type Product } from "@/components/proto/catalog";
import { ArrowIcon, SearchIcon } from "../../_components/icons";
import { money } from "../../_components/ui";
import { useScene } from "../_tools/hooks";
import { AGENT_FILM as F, LINKS } from "./copy";
import Player from "./Film";
import Shot from "./Shot";
import Slate from "./Slate";
import a from "./home.module.css";

const byId = (id: string) => PRODUCTS.find((p) => p.id === id) ?? PRODUCTS[0];
const EAR = byId("earbuds-white");
const HEAD = byId("headphones-black");
const SPEAKER = byId("speaker-sand");

/* The beats, in order. `p` is which of the five problems the beat belongs
   to; a problem's first beat opens with its numbered card. */
const BEATS = [
  { p: 0, ms: 3200, cursor: [72, 20] },
  { p: 1, ms: 3200, cursor: [22, 58] },
  { p: 2, ms: 3000, cursor: [58, 52] },
  { p: 2, ms: 2400, cursor: [70, 44] },
  { p: 2, ms: 2200, cursor: [60, 66] },
  { p: 2, ms: 2600, cursor: [64, 48] },
  { p: 2, ms: 2400, cursor: [80, 8] },
  { p: 3, ms: 3200, cursor: [40, 46] },
  { p: 3, ms: 2600, cursor: [66, 60] },
  { p: 4, ms: 3200, cursor: [50, 66] },
] as const;
const MS = BEATS.map((b) => b.ms);
const OPENS = BEATS.map((b, i) => i === 0 || BEATS[i - 1].p !== b.p);

/**
 * Scene 01: Growmerce Agent, by way of the problems it is for. A short film
 * of one shopper trying to buy earbuds in a store with nobody in it, cut
 * down from the studio's own problem-statement film. Five numbered problems:
 *   1  Too many results          211 for "earbuds"
 *   2  Filters fail              271 options, 2 results, one a speaker
 *   3  Choosing is exhausting    look-alikes, jargon, ratings that disagree,
 *                                the fine print, 20 tabs and nothing bought
 *   4  The store doesn't speak   the shopper mutters in Hinglish; the page
 *      your language             and its bot only know English and orders
 *   5  No one to ask             and it stops there
 * The store is staged (its counts are its own UI, not claims about the
 * world) and stocked from the demo catalogue. The answer is on the Agent's page.
 */
export default function AgentFilm() {
  const { ref, beat, loop, attrs } = useScene<HTMLElement>(MS, F.still);
  const at = BEATS[beat];
  const prob = F.problems[at.p];
  const line = F.subs[beat];
  return (
    <section ref={ref} id="sc-agent" className={`${a.agent} ${a.pfilm}`} data-em-tone="bone" {...attrs}>
      <div className={`${a.wrap} ${a.filmIn}`}>
        <Shot className={`${a.filmCopy} ${a.cut}`}>
          <Slate n="01" tag={F.status}>
            The problem
          </Slate>
          <h2 className={a.tool}>
            <span className={a.toolIcon}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/r2/reel/agent/growmerce-agent-icon.png" alt="" width={512} height={512} loading="lazy" />
            </span>
            {F.name}
          </h2>
          <p className={a.problem}>
            Online, there’s <em>no one</em> to ask.
          </p>
          <div className={a.ctas}>
            <Link href={LINKS.agent} className={a.pill}>
              {F.cta}
              <ArrowIcon />
            </Link>
          </div>
        </Shot>

        <Player
          title={`Problem ${at.p + 1}/${F.problems.length} · ${prob}`}
          moreTabs={beat === 6 ? 19 : 0}
          url={beat === 0 || beat === 1 || beat === 2 ? "yourstore.com/search?q=earbuds" : beat >= 7 ? "yourstore.com/collections/audio" : `yourstore.com/products/${EAR.id}`}
          beats={MS}
          beat={beat}
          loop={loop}
          live={attrs["data-live"]}
          sub={line.text}
          gloss={"gloss" in line ? line.gloss : undefined}
          cursor={at.cursor}
          alt={`A short film of five problems a shopper meets buying earbuds online. ${F.problems.map((t, i) => `${i + 1}: ${t}.`).join(" ")} It ends with nobody to ask.`}
        >
          <Frame key={`${loop}-${beat}`} beat={beat} />
          {OPENS[beat] ? (
            <div key={`slam-${loop}-${beat}`} className={a.slam}>
              <span>Problem</span>
              <b>
                {at.p + 1}
                <i>/{F.problems.length}</i>
              </b>
              <strong>{prob}</strong>
            </div>
          ) : null}
        </Player>
      </div>
    </section>
  );
}

/** What the store's page shows on each beat. */
function Frame({ beat }: { beat: number }) {
  switch (beat) {
    case 0:
      return (
        <div className={a.srp}>
          <Bar q="earbuds" />
          <p className={a.srpCount}>
            <b>{F.results} results</b> for “earbuds”
          </p>
          <div className={a.wall}>
            <Grid items={Array.from({ length: 12 }, (_, i) => ({ p: EAR, price: EAR.price + ((i * 7) % 5) * 3 }))} />
          </div>
        </div>
      );
    case 1:
      return (
        <div className={a.flt}>
          <div className={a.fltSide}>
            <b>
              Filters <span>· {F.filters} options</span>
            </b>
            {F.picked.map((label, i) => (
              <span key={label} className={a.fltRow} data-on="" style={{ "--i": i } as CSSProperties}>
                <i />
                {label}
              </span>
            ))}
            {[0, 1, 2, 3, 4].map((k) => (
              <span key={k} className={a.fltRow}>
                <i />
                <u />
              </span>
            ))}
          </div>
          <div className={a.fltMain}>
            <p className={a.srpCount}>
              <b>2 results</b>
            </p>
            <Grid two items={[{ p: EAR }, { p: SPEAKER, flag: "Not earbuds" }]} />
          </div>
        </div>
      );
    case 2:
      return (
        <div className={a.srp}>
          <p className={a.srpCount}>
            <b>Compare</b> · 4 of {F.results}
          </p>
          <Grid items={[0, 3, 6, 10].map((d) => ({ p: EAR, price: EAR.price + d, stars: true }))} />
        </div>
      );
    case 3:
      return (
        <div className={a.sheetP}>
          <b>{EAR.name} · Specifications</b>
          {F.jargon.map((j, i) => (
            <p key={j} className={a.spec} style={{ "--i": i } as CSSProperties}>
              <span>{j}</span>
              <u />
              <em>?</em>
            </p>
          ))}
        </div>
      );
    case 4:
      return (
        <div className={a.rev}>
          <div className={a.revScore}>
            <b>4.3</b>
            <strong>{F.ratings}</strong>
            <span>ratings</span>
          </div>
          <div className={a.revBars}>
            {[46, 12, 8, 9, 25].map((w, i) => (
              <span key={i} className={a.revBar} style={{ "--i": i, "--w": `${w * 2}%` } as CSSProperties}>
                {5 - i}★
                <u>
                  <i />
                </u>
              </span>
            ))}
          </div>
        </div>
      );
    case 5:
      return (
        <div className={a.fine}>
          <b>About this item</b>
          <i />
          <i />
          <p>
            Built-in microphones with noise cancellation <mark>for voice calls only</mark>. Does not reduce outside sound while listening.
          </p>
          <i />
          <i />
          <i />
        </div>
      );
    case 6:
      return (
        <div className={a.gone}>
          <div className={a.goneStats}>
            <span>
              <b>20</b>
              tabs open
            </span>
            <span data-zero="">
              <b>0</b>
              items in cart
            </span>
          </div>
          <em>Session ended.</em>
        </div>
      );
    case 7:
    case 8:
      return (
        <Shelf>
          {beat === 8 ? (
            <div className={a.bot}>
              <b>Store bot</b>
              <p>I can help with:</p>
              <span>Order status</span>
              <span>Warranty</span>
            </div>
          ) : null}
        </Shelf>
      );
    default:
      return (
        <>
          <Shelf dim />
          <p className={a.askLine}>In a real shop, you’d just ask someone.</p>
        </>
      );
  }
}

/** The store's audio shelf: everything on it is in English. */
function Shelf({ dim = false, children }: { dim?: boolean; children?: ReactNode }) {
  return (
    <div className={a.lang} data-dim={dim ? "" : undefined}>
      <p className={a.langNav}>
        <span>New arrivals</span>
        <span>Best sellers</span>
        <span>Deals</span>
        <span>Support</span>
      </p>
      <Grid items={[{ p: EAR }, { p: HEAD }, { p: SPEAKER }, { p: EAR, price: EAR.price + 10 }]} blurb />
      {children}
    </div>
  );
}

function Bar({ q }: { q: string }) {
  return (
    <div className={a.srpBar}>
      <SearchIcon />
      <span>{q}</span>
    </div>
  );
}

type Item = { p: Product; price?: number; flag?: string; stars?: boolean };

/** A grid of result tiles. Photos, names and blurbs are the catalogue's; a look-alike's price is nudged for the scene. */
function Grid({ items, two = false, blurb = false }: { items: Item[]; two?: boolean; blurb?: boolean }) {
  return (
    <ul className={a.srpGrid} data-two={two ? "" : undefined}>
      {items.map(({ p, price, flag, stars }, i) => (
        <li key={i} style={{ "--i": i } as CSSProperties}>
          <div className={a.srpImg}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={productThumb(p.id)} alt="" width={256} height={256} loading="lazy" />
          </div>
          <span className={a.srpName}>{p.name}</span>
          {blurb ? <span className={a.srpBlurb}>{p.blurb}</span> : null}
          <span className={a.srpPrice}>
            {money(price ?? p.price)}
            {stars ? <i> · ★ 4.3</i> : null}
          </span>
          {flag ? <span className={a.srpFlag}>{flag}</span> : null}
        </li>
      ))}
    </ul>
  );
}
