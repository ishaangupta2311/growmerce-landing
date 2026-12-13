"use client";

import type { WooSale } from "@/lib/growsearch/woo-sale";
import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { productThumb } from "@/components/proto/catalog";
import { search } from "@/components/proto/search-engine";
import { ArrowIcon, CheckIcon, ChevronIcon, SearchIcon } from "../_components/icons";
import { money } from "../_components/ui";
import { notes } from "../_components/screen/reel";
import { MicIcon } from "./bits";
import { ASKS, INBOX, LINKS, PLATFORMS, PLUSH, REEL_COPY, REEL_QUERIES } from "./copy";
import r from "./reels.module.css";

/* ------------------------------------------------------------------ */
/* 01 · Growmerce Agent: what else you can ask it for                  */
/* ------------------------------------------------------------------ */

const ASK_FACE = ["talk", "happy", "wink"] as const;

/**
 * The Agent's film earlier on the page only showed the problem. This reel is
 * part of what the Agent does about it, one cut each: it shares the store's offers, looks up a signed-in customer's
 * order, and opens a page. The shopper's words are on the dark caption; the
 * list says what the Agent does about them. No answers are made up.
 */
export function AskReel({ beat }: { beat: number }) {
  const said = ASKS[beat]?.said ?? ASKS[0].said;
  return (
    <>
      <div className={r.copy}>
        <h3 id="reel-ask-h" className={r.h}>
          {REEL_COPY.ask.title}
        </h3>
      </div>
      <div className={`${r.scene} ${r.ask}`}>
        <p key={said} className={r.said}>
          <i aria-hidden>
            <MicIcon />
          </i>
          <span className={r.sr}>A shopper says: {said}</span>
          <span aria-hidden>
            “
            {said.split(" ").map((w, k, all) => (
              <span key={k} className={r.word} style={{ "--k": k } as CSSProperties}>
                {w}
                {k < all.length - 1 ? " " : ""}
              </span>
            ))}
            ”
          </span>
        </p>
        <ol className={r.does} aria-label="What the Agent does when asked">
          {ASKS.map((a, k) => (
            <li key={a.does} data-s={k < beat ? "done" : k === beat ? "on" : "todo"}>
              <i aria-hidden>{k <= beat ? <CheckIcon /> : k + 1}</i>
              <span className={r.doesText}>
                <b>{a.does}</b>
                {"note" in a ? <span>{a.note}</span> : null}
              </span>
            </li>
          ))}
        </ol>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={beat} className={`${r.pop} ${r.popSide}`} src={`${PLUSH}/close/closeup-${ASK_FACE[beat] ?? "happy"}.webp`} alt="The Agent's mascot, a white plush shop with a headset" width={720} height={1280} loading="lazy" />
      </div>
      <Link href={LINKS.agent} className={r.go}>
        {REEL_COPY.ask.link}
        <ArrowIcon />
      </Link>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 02 · Growsearch: the thing the shop does not sell                   */
/* ------------------------------------------------------------------ */

const TYPE_MS = 52;
const LEAD_MS = 420;

/**
 * Growsearch's film earlier on the page showed a search that can't read a
 * typo, a budget or a "not". This reel shows what Growsearch does with two
 * more: a search for something the shop doesn't stock, then a "not". Each
 * cut is one sentence a shopper might really type; the answer is whatever
 * the demo engine returns for it, and the glass card says what was understood.
 */
export function SearchReel({ beat, live, still }: { beat: number; live: boolean; still: boolean }) {
  const q = REEL_QUERIES[beat] ?? REEL_QUERIES[0];
  /* An idle frame (and reduced motion) shows the finished search; the reel in the spotlight types it. */
  const id = `${beat}:${live && !still}`;
  const start = live && !still ? 0 : q.length;
  const [typed, setTyped] = useState({ id, n: start });
  if (typed.id !== id) setTyped({ id, n: start });
  const n = typed.id === id ? typed.n : start;
  const done = n >= q.length;

  useEffect(() => {
    if (done) return;
    const t = window.setTimeout(() => setTyped((s) => (s.id === id ? { id, n: s.n + 1 } : s)), n === 0 ? LEAD_MS : TYPE_MS);
    return () => window.clearTimeout(t);
  }, [done, n, id]);

  const o = done ? search(q) : null;
  const read = o ? notes(o) : [];
  return (
    <>
      <div className={r.copy}>
        <h3 id="reel-search-h" className={r.h}>
          {REEL_COPY.search.title}
        </h3>
        <p className={r.line}>{REEL_COPY.search.line}</p>
      </div>
      <div className={`${r.scene} ${r.search}`}>
        <i className={r.glow} aria-hidden />
        <div className={r.panel}>
          <div className={r.bar}>
            <SearchIcon />
            <span>
              <span className={r.sr}>A shopper types: {q}</span>
              <span aria-hidden>{q.slice(0, n)}</span>
            </span>
            {done ? null : <i className={r.caret} aria-hidden />}
          </div>
          {o ? (
            <>
              <p className={o.recovery ? r.note : r.msg}>{o.message}</p>
              <ul className={r.grid}>
                {o.products.slice(0, 2).map((p, k) => (
                  <li key={p.id} className={r.gridTile} style={{ "--k": k } as CSSProperties}>
                    <div className={r.gridImg}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={productThumb(p.id)} alt="" width={256} height={256} loading="lazy" />
                    </div>
                    <span className={r.gridName}>{p.name}</span>
                    <span className={r.gridPrice}>{money(p.price)}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
        {o ? (
          <ul key={q} className={r.read} aria-label="What Growsearch understood">
            {read.map((x, k) => (
              <li key={x.label} style={{ "--k": k } as CSSProperties}>
                <b>{x.label}</b>
                {x.text}
              </li>
            ))}
            <li style={{ "--k": read.length } as CSSProperties}>
              <b>{o.recovery ? "Shown instead" : "Found"}</b>
              {o.products.length} {o.recovery ? "close matches" : "in stock"}
            </li>
          </ul>
        ) : null}
      </div>
      <Link href={LINKS.growsearch} className={r.go}>
        {REEL_COPY.search.link}
        <ArrowIcon />
      </Link>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 03 · The owner                                                      */
/* ------------------------------------------------------------------ */

/**
 * What the store's owner keeps: first the assistant's name, look and
 * instructions (theirs to choose), then every conversation, to read. The
 * lines in the inbox are the things shoppers say elsewhere on this page.
 */
export function OwnerReel({ beat }: { beat: number }) {
  return (
    <>
      <div className={r.copy}>
        <h3 id="reel-owner-h" className={r.h}>
          {REEL_COPY.owner.title}
        </h3>
        <p className={r.line}>{REEL_COPY.owner.line}</p>
      </div>
      <div className={`${r.scene} ${r.owner}`}>
        {beat === 0 ? (
          <div key="settings" className={r.sheet}>
            <p className={r.sheetK}>Your assistant</p>
            <div className={r.field}>
              <span>Name</span>
              <b>
                Shop assistant
                <i className={r.caret} aria-hidden />
              </b>
            </div>
            <div className={`${r.field} ${r.fieldRow}`}>
              <span>Look</span>
              <span className={r.looks} aria-hidden>
                <i />
                <i />
                <i />
              </span>
            </div>
            <div className={r.field}>
              <span>Instructions</span>
              <b>Keep answers short and friendly.</b>
            </div>
          </div>
        ) : (
          <div key="inbox" className={r.sheet}>
            <p className={r.sheetK}>
              Conversations
              <span>Every one</span>
            </p>
            <ul className={r.inbox}>
              {INBOX.map((t, k) => (
                <li key={t} style={{ "--k": k } as CSSProperties}>
                  <i aria-hidden>
                    <MicIcon />
                  </i>
                  <span>{t}</span>
                  <ChevronIcon />
                </li>
              ))}
            </ul>
          </div>
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={beat} className={`${r.pop} ${r.popSide}`} src={`${PLUSH}/close/closeup-happy.webp`} alt="" width={720} height={1280} loading="lazy" />
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 04 · Setup                                                          */
/* ------------------------------------------------------------------ */

/** The end card: no hiring, no code, and where it runs today. The plush waves, then hops. */
export function SetupReel({ beat, woo }: { beat: number; woo: WooSale["state"] }) {
  return (
    <>
      <div className={r.copy}>
        <h3 id="reel-setup-h" className={r.h}>
          {REEL_COPY.setup.title}
        </h3>
        <p className={r.line}>{REEL_COPY.setup.line[woo]}</p>
      </div>
      <div className={`${r.scene} ${r.setup}`}>
        <ul className={r.plats} aria-label="Platforms">
          {PLATFORMS.map((p) => ({ ...p, state: p.name === "Shopify" ? "open" : woo })).map((p) => (
            <li key={p.name} data-now={p.state === "soon" ? undefined : ""}>
              {/* The logo's ink silhouette (not yet) is the logo used as a mask, not a filter. */}
              <Link href={p.href} aria-label={`Growsearch for ${p.name}`} className={r.platLogo} style={{ "--logo": `url(${p.logo})` } as CSSProperties}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.logo} alt="" width={p.w} height={p.h} loading="lazy" />
              </Link>
              {p.state === "unknown" ? null : <span>{p.state === "open" ? "Today" : "Next"}</span>}
            </li>
          ))}
        </ul>
        <i className={r.floor} aria-hidden />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={beat} className={r.stand} data-hop={beat >= 1 ? "" : undefined} src={`${PLUSH}/${beat >= 1 ? "p-hop" : "p-wave"}.webp`} alt="The Growmerce plush, a little white shop wearing a headset" width={900} height={900} loading="lazy" />
      </div>
    </>
  );
}
