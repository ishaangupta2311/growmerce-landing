"use client";

import type { WooSale } from "@/lib/growsearch/woo-sale";
import Link from "next/link";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { productThumb } from "@/components/proto/catalog";
import { search } from "@/components/proto/search-engine";
import { CheckIcon, ChevronIcon, SearchIcon } from "../_components/icons";
import { money } from "../_components/ui";
import { notes } from "../_components/screen/reel";
import { MicIcon } from "./bits";
import { ASKS, INBOX, PLATFORMS, PLUSH, REEL_JACKET, REEL_QUERIES, REEL_RULE, REEL_RULE_CHAT, REEL_STEPS, REEL_TAG } from "./copy";
import r from "./reels.module.css";

/* ------------------------------------------------------------------ */
/* 01 · Growmerce Agent: asked, answered, done                         */
/* ------------------------------------------------------------------ */

const ASK_FACE = ["talk", "happy", "talk", "wink"] as const;

/** One turn of a conversation: the shopper's words, the Agent's, then what it did. */
function Turn({ said, answer, children }: { said: string; answer: string; children?: ReactNode }) {
  return (
    <>
      <p className={r.said}>
        <i aria-hidden>
          <MicIcon />
        </i>
        <span className={r.sr}>A shopper says: {said}</span>
        <span aria-hidden>
          {said.split(" ").map((w, k, all) => (
            <span key={k} className={r.word} style={{ "--k": k } as CSSProperties}>
              {w}
              {k < all.length - 1 ? " " : ""}
            </span>
          ))}
        </span>
      </p>
      <p className={r.answer}>
        <span className={r.sr}>The Agent answers: </span>
        {answer}
      </p>
      {children}
    </>
  );
}

function JacketCard({ added }: { added?: boolean }) {
  return (
    <div className={`${r.act} ${r.item}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={productThumb(REEL_JACKET.id)} alt="" width={256} height={256} loading="lazy" />
      <span>
        <b>{REEL_JACKET.name}</b>
        {money(REEL_JACKET.price)}
        {added ? (
          <em>
            <CheckIcon />
            Added to cart
          </em>
        ) : null}
      </span>
    </div>
  );
}

/** A shopper asks, the Agent answers and takes the action, four times. The tag says who isn't in the picture. */
export function AskReel({ beat }: { beat: number }) {
  const a = ASKS[beat] ?? ASKS[0];
  return (
    <div className={`${r.scene} ${r.ask}`}>
      <p className={r.tag}>{REEL_TAG}</p>
      <div key={beat} className={r.talk}>
        <Turn said={a.said} answer={a.answer}>
          {beat === 0 ? <JacketCard /> : null}
          {beat === 1 ? (
            <div className={`${r.act} ${r.code}`}>
              <b>FREESHIPPING</b>
              <span>
                <CheckIcon />
              </span>
            </div>
          ) : null}
          {beat === 2 ? (
            <ol className={`${r.act} ${r.trail}`}>
              <li>Ordered</li>
              <li>Packed</li>
              <li data-now="">On its way</li>
            </ol>
          ) : null}
          {beat === 3 ? <JacketCard added /> : null}
        </Turn>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img key={`f${beat}`} className={`${r.pop} ${r.popSide}`} src={`${PLUSH}/close/closeup-${ASK_FACE[beat] ?? "happy"}.webp`} alt="The Agent's mascot, a white plush shop with a headset" width={720} height={1280} loading="lazy" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 02 · Growsearch: searches as people type them                      */
/* ------------------------------------------------------------------ */

const TYPE_MS = 52;
const LEAD_MS = 420;

/**
 * Four searches a shopper might really type: a sentence, a typo, a budget,
 * and a thing the shop doesn't stock. The answer is whatever the demo engine
 * returns for it, and the glass card says what was understood.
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
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 03 · Your control                                                   */
/* ------------------------------------------------------------------ */

/**
 * The owner chooses the look and writes the instructions once; the next cut
 * is the Agent keeping to them with a shopper, and the last is every
 * conversation, there to read.
 */
export function OwnerReel({ beat }: { beat: number }) {
  return (
    <div className={`${r.scene} ${r.owner}`}>
      {beat === 0 ? (
        <div key="look" className={r.sheet}>
          <p className={r.sheetK}>Your assistant</p>
          <div className={r.field}>
            <span>Name</span>
            <b>
              Shop assistant
              <i className={r.caret} aria-hidden />
            </b>
          </div>
          <div className={`${r.field} ${r.fieldRow}`}>
            <span>Color</span>
            <span className={r.looks} aria-hidden>
              <i />
              <i />
              <i />
            </span>
          </div>
        </div>
      ) : beat === 1 ? (
        <div key="rules" className={r.sheet}>
          <p className={r.sheetK}>
            Instructions
            <span>Set once</span>
          </p>
          <p className={r.rule}>
            {REEL_RULE.split(" ").map((w, k) => (
              <span key={k} className={r.word} style={{ "--k": k } as CSSProperties}>
                {w}{" "}
              </span>
            ))}
            <i className={r.caret} aria-hidden />
          </p>
        </div>
      ) : beat === 2 ? (
        <div key="chat" className={r.talk}>
          <p className={r.kept}>
            <span>Your instructions</span>
            {REEL_RULE}
          </p>
          <Turn said={REEL_RULE_CHAT.said} answer={REEL_RULE_CHAT.answer} />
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
      <img key={beat} className={`${r.pop} ${r.popSide}`} src={`${PLUSH}/close/closeup-${beat === 2 ? "talk" : "happy"}.webp`} alt="" width={720} height={1280} loading="lazy" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 04 · Easy setup                                                     */
/* ------------------------------------------------------------------ */

const SHELF = ["shell-jacket-navy", "rain-jacket-yellow"] as const;

/** Where it runs, the three steps on Shopify, and the storefront with the assistant on it. */
export function SetupReel({ beat, woo }: { beat: number; woo: WooSale["state"] }) {
  if (beat === 1)
    return (
      <div className={`${r.scene} ${r.setup} ${r.pad}`}>
        <ol key="steps" className={r.steps}>
          {REEL_STEPS.map((t, k) => (
            <li key={t} style={{ "--k": k } as CSSProperties}>
              <i aria-hidden>
                <CheckIcon />
              </i>
              {t}
            </li>
          ))}
        </ol>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={`${r.pop} ${r.popSide}`} src={`${PLUSH}/close/closeup-happy.webp`} alt="" width={720} height={1280} loading="lazy" />
      </div>
    );
  if (beat >= 2)
    return (
      <div className={`${r.scene} ${r.setup} ${r.pad}`}>
        <div key="shop" className={r.shop}>
          <p>
            <b>Your store</b>
            <SearchIcon />
          </p>
          <ul>
            {SHELF.map((id) => (
              <li key={id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={productThumb(id)} alt="" width={256} height={256} loading="lazy" />
              </li>
            ))}
          </ul>
          <span className={r.live}>Hi! What are you looking for?</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={r.bubble} src={`${PLUSH}/p-front.webp`} alt="The assistant, live on the storefront" width={900} height={900} loading="lazy" />
        </div>
      </div>
    );
  return (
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
      <img className={r.stand} src={`${PLUSH}/p-wave.webp`} alt="The Growmerce plush, a little white shop wearing a headset" width={900} height={900} loading="lazy" />
    </div>
  );
}
