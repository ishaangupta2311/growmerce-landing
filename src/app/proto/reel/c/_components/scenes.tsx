"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import {
  PRODUCTS,
  productThumb,
  type Product,
} from "@/components/proto/catalog";
import { search } from "@/components/proto/search-engine";
import { IMG } from "@/app/(site)/_components/assets";
import {
  ArrowIcon,
  CheckIcon,
  CloseIcon,
  SearchIcon,
} from "@/app/(site)/_components/icons";
import PhotoPhone from "@/app/(site)/_components/PhotoPhone";
import { money } from "@/app/(site)/_components/ui";
import { notes } from "@/app/(site)/_components/screen/reel";
import Mascot3D from "@/app/(site)/_tools/Mascot3D";
import { COPY, LINKS, PLATFORMS, PLUSH, QUERIES, SAID } from "./copy";
import c from "../c.module.css";

const MASCOT_ALT =
  "The Growmerce Agent mascot: a small white plush shop wearing a headset";

/* ------------------------------------------------------------------ */
/* 01 · The company                                                    */
/* ------------------------------------------------------------------ */

/**
 * The opening reel is the company, in one sentence, with its two tools as
 * two doors, each to its own page. The plush pops up from the bottom edge in
 * front of a low sun; on the second cut it winks.
 */
export function CompanyScene({ beat, live }: { beat: number; live: boolean }) {
  /* The 3D toy plays only while this reel is in the spotlight. An idle frame
     is drawn scaled down, and a WebGL canvas measured at that scale comes out
     the wrong size, so the toy leaves with the spotlight (the photo stays)
     and comes back once the frame has grown to full size again. */
  const [toy, setToy] = useState(live);
  useEffect(() => {
    const t = window.setTimeout(() => setToy(live), live ? 950 : 0);
    return () => window.clearTimeout(t);
  }, [live]);
  return (
    <>
      <div className={c.copy}>
        <h1 id="reel-company-h" className={c.h}>
          Growmerce makes AI that helps your store <em>sell.</em>
        </h1>
        <p className={c.line}>{COPY.company.line}</p>
      </div>
      <div className={`${c.scene} ${c.company}`}>
        <i className={c.sun} aria-hidden />
        <ul className={c.tools}>
          <li>
            <Link href={LINKS.agent} className={c.tool}>
              <span className={c.toolIcon} data-kind="agent">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`${PLUSH}/p-front.webp`}
                  alt=""
                  width={900}
                  height={900}
                />
              </span>
              <span className={c.toolText}>
                <b>Growmerce Agent</b>
                <span>Launching soon</span>
              </span>
              <ArrowIcon />
            </Link>
          </li>
          <li>
            <Link href={LINKS.growsearch} className={c.tool}>
              <span className={c.toolIcon}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={IMG.icons.search} alt="" width={384} height={384} />
              </span>
              <span className={c.toolText}>
                <b>Growsearch</b>
                <span data-live="">Live</span>
              </span>
              <ArrowIcon />
            </Link>
          </li>
        </ul>
        {/* MASCOT-3D SLOT, filled: the real-time plush is the page's hero and
            its one WebGL canvas. It rises from the bottom edge of the frame
            where the close-up photo did (the photo holds the place until it
            loads): it waves on the first cut and winks on the second. */}
        <Mascot3D
          className={c.popLive}
          still={`${PLUSH}/close/closeup-${beat >= 1 ? "wink" : "happy"}.webp`}
          size={[720, 1280]}
          alt={MASCOT_ALT}
          on={toy && live}
          expression={beat >= 1 ? "wink" : "happy"}
          action={beat === 0 ? "wave" : "idle"}
          eager
        />
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 02 · Growmerce Agent                                                */
/* ------------------------------------------------------------------ */

/* The shelf on the store page, and the two things on it that suit a commute.
   Straight from the demo catalogue: its audio shelf, and that shelf's
   "commute" tags. */
const SHELF = PRODUCTS.filter((p) => p.category === "audio").slice(0, 3);
const PICKS = SHELF.filter((p) => p.tags.includes("commute")).slice(0, 2);
const ADDED =
  PICKS.find((p) => p.tags.includes("earbuds")) ?? PICKS[PICKS.length - 1];

/**
 * The flagship, in three cuts on one store page.
 *   1. The shopper says what they need out loud; the voice pill listens.
 *   2. The assistant answers with two products, and the plush walks onto the
 *      page and points at them where they sit on the shelf.
 *   3. "Add the earbuds to my cart": the cart counts one, and the plush pops
 *      up from the bottom edge, pleased.
 * The widget is the real one, rebuilt: white card, mascot header, grey reply
 * bubble, product cards with a black footer and a white Add pill, the dark
 * voice pill with its orange mic.
 */
export function AgentScene({ beat }: { beat: number }) {
  const said = SAID[beat] ?? SAID[0];
  return (
    <>
      <div className={c.copy}>
        <h2 id="reel-agent-h" className={c.h}>
          {COPY.agent.title}
        </h2>
        <p className={c.line}>{COPY.agent.line}</p>
      </div>
      <div className={`${c.scene} ${c.agent}`}>
        <p key={said} className={c.said}>
          <i aria-hidden>
            <MicIcon />
          </i>
          <span className={c.sr}>A shopper says: {said}</span>
          <span aria-hidden>
            “
            {said.split(" ").map((w, k) => (
              <span
                key={k}
                className={beat === 1 ? undefined : c.word}
                style={{ "--k": k } as CSSProperties}
              >
                {w}{" "}
              </span>
            ))}
            ”
          </span>
        </p>

        <div className={c.store}>
          <div className={c.storeBar}>
            <span className={c.storeName}>
              <i aria-hidden />
              Your store
            </span>
            <span className={c.cart}>
              <CartIcon />
              {beat === 2 ? <b>1</b> : null}
              <span className={c.sr}>
                {beat === 2 ? "Cart, 1 item" : "Cart, empty"}
              </span>
            </span>
          </div>
          <ul className={c.tiles}>
            {SHELF.map((p) => (
              <li
                key={p.id}
                className={c.tile}
                data-hit={beat === 1 && PICKS.includes(p) ? "" : undefined}
              >
                <div className={c.tileImg}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={productThumb(p.id)}
                    alt=""
                    width={256}
                    height={256}
                  />
                </div>
                <span className={c.tileName}>{p.name}</span>
                <span className={c.tilePrice}>{money(p.price)}</span>
              </li>
            ))}
          </ul>
          {beat === 1 ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className={c.pointer}
              src={`${PLUSH}/p-point-left.webp`}
              alt="The assistant's mascot pointing at the two products on the page"
              width={900}
              height={900}
            />
          ) : null}

          <div className={c.widget}>
            {/* The rest of the page, out of focus behind the widget. */}
            <span className={c.skel} aria-hidden>
              <i />
              <i />
              <i />
            </span>
            {beat === 0 ? <VoicePill /> : null}
            {beat === 1 ? <ChatCard /> : null}
            {beat === 2 ? <AddedCard p={ADDED} /> : null}
          </div>
        </div>

        {beat === 2 ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className={`${c.pop} ${c.popSide}`}
            src={`${PLUSH}/close/closeup-love.webp`}
            alt="The mascot, delighted"
            width={720}
            height={1280}
          />
        ) : null}
      </div>
      <Link href={LINKS.agent} className={c.go}>
        {COPY.agent.link}
        <ArrowIcon />
      </Link>
    </>
  );
}

function Face() {
  return (
    <span className={c.face}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${PLUSH}/p-front.webp`} alt="" width={900} height={900} />
    </span>
  );
}

/** The widget's voice pill: dark, the assistant's face with its green dot, the orange waveform, the red hang-up. */
function VoicePill() {
  return (
    <div className={c.voice}>
      <span className={c.voiceFace}>
        <Face />
        <i aria-hidden />
      </span>
      <span className={c.voiceText}>
        <b>Shop assistant</b>
        <span>Listening…</span>
      </span>
      <span className={c.wave} aria-hidden>
        {Array.from({ length: 9 }, (_, k) => (
          <i key={k} style={{ "--k": k } as CSSProperties} />
        ))}
      </span>
      <span className={c.hang} aria-hidden>
        <CloseIcon />
      </span>
    </div>
  );
}

function ChatHead() {
  return (
    <div className={c.chatHead}>
      <Face />
      <b>Shop assistant</b>
      <CloseIcon />
    </div>
  );
}

/** The chat card: the reply in a grey bubble, then a card for each product it named. */
function ChatCard() {
  return (
    <div className={c.chat}>
      <ChatHead />
      <p className={c.bubble}>These two are good for a commute.</p>
      <ul className={c.cards}>
        {PICKS.map((p, k) => (
          <li
            key={p.id}
            className={c.card}
            style={{ "--k": k } as CSSProperties}
          >
            <div className={c.cardImg}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={productThumb(p.id)} alt="" width={256} height={256} />
            </div>
            <div className={c.cardFoot}>
              <b>{p.name}</b>
              <span>Add</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The same card after "add it to my cart": the green tick, the product, and the way to the till. */
function AddedCard({ p }: { p: Product }) {
  return (
    <div className={`${c.chat} ${c.added}`}>
      <p className={c.addedHead}>
        <i aria-hidden>
          <CheckIcon />
        </i>
        Added to your cart
      </p>
      <div className={c.addedRow}>
        <div className={c.addedImg}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={productThumb(p.id)} alt="" width={256} height={256} />
        </div>
        <span>
          <b>{p.name}</b>
          <span>{money(p.price)} · Qty 1</span>
        </span>
      </div>
      <span className={c.checkout}>Check out</span>
    </div>
  );
}

function MicIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      <rect x="6" y="2" width="4" height="7.5" rx="2" fill="currentColor" />
      <path
        d="M3.8 7.6a4.2 4.2 0 0 0 8.4 0M8 11.8V14"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <path
        d="M2.5 3.5h2.2l1.9 9h8.2l1.7-6.4H6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="7.6" cy="16" r="1.2" fill="currentColor" />
      <circle cx="14" cy="16" r="1.2" fill="currentColor" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* 03 · Growsearch                                                     */
/* ------------------------------------------------------------------ */

const TYPE_MS = 46;
const LEAD_MS = 420;

/**
 * A hand lifts a phone into the frame and it types a messy search. Each cut
 * is one sentence a shopper might really type; the answer is whatever the
 * demo engine returns for it, and the glass card says what was understood.
 */
export function SearchScene({
  beat,
  live,
  still,
}: {
  beat: number;
  live: boolean;
  still: boolean;
}) {
  const q = QUERIES[beat] ?? QUERIES[0];
  /* An idle frame (and reduced motion) shows the finished search; the reel in the spotlight types it. */
  const id = `${beat}:${live && !still}`;
  const start = live && !still ? 0 : q.length;
  const [typed, setTyped] = useState({ id, n: start });
  if (typed.id !== id) setTyped({ id, n: start });
  const n = typed.id === id ? typed.n : start;
  const done = n >= q.length;

  useEffect(() => {
    if (done) return;
    const t = window.setTimeout(
      () => setTyped((s) => (s.id === id ? { id, n: s.n + 1 } : s)),
      n === 0 ? LEAD_MS : TYPE_MS,
    );
    return () => window.clearTimeout(t);
  }, [done, n, id]);

  const o = done ? search(q) : null;
  const read = o ? notes(o) : [];
  const hand = IMG.handPhone;
  return (
    <>
      <div className={c.copy}>
        <h2 id="reel-search-h" className={c.h}>
          {COPY.search.title}
        </h2>
        <p className={c.line}>{COPY.search.line}</p>
      </div>
      <div className={`${c.scene} ${c.search}`}>
        <i className={c.glow} aria-hidden />
        <PhotoPhone
          className={c.hand}
          src={hand.src}
          width={hand.w}
          height={hand.h}
          corners={hand.corners}
          screen="#fff7ee"
          radius={34}
          screenWidth={236}
          alt="A hand holding up a phone that is searching an online store"
        >
          <div className={c.scr}>
            <div className={c.scrBar}>
              <SearchIcon />
              <span>
                <span className={c.sr}>A shopper types: {q}</span>
                <span aria-hidden>{q.slice(0, n)}</span>
              </span>
              {done ? null : <i className={c.caret} aria-hidden />}
            </div>
            {o ? (
              <>
                <p className={o.recovery ? c.scrNote : c.scrMsg}>{o.message}</p>
                <ul className={c.scrGrid}>
                  {o.products.slice(0, 4).map((p, k) => (
                    <li
                      key={p.id}
                      className={c.scrTile}
                      style={{ "--k": k } as CSSProperties}
                    >
                      <div className={c.scrImg}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={productThumb(p.id)}
                          alt=""
                          width={256}
                          height={256}
                        />
                      </div>
                      <span className={c.scrName}>{p.name}</span>
                      <span className={c.scrPrice}>{money(p.price)}</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </div>
        </PhotoPhone>
        {o ? (
          <ul
            key={q}
            className={c.read}
            aria-label="What Growsearch understood"
          >
            {read.map((r, k) => (
              <li key={r.label} style={{ "--k": k } as CSSProperties}>
                <b>{r.label}</b>
                {r.text}
              </li>
            ))}
            <li style={{ "--k": read.length } as CSSProperties}>
              <b>{o.recovery ? "Shown instead" : "Found"}</b>
              {o.products.length} {o.recovery ? "close matches" : "in stock"}
            </li>
          </ul>
        ) : null}
      </div>
      <Link href={LINKS.growsearch} className={c.go}>
        {COPY.search.link}
        <ArrowIcon />
      </Link>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 04 · The studio                                                     */
/* ------------------------------------------------------------------ */

/** The end card: who made all this, where it runs today, and the one thing to do next. */
export function StudioScene({ beat }: { beat: number }) {
  return (
    <>
      <div className={c.copy}>
        <h2 id="reel-studio-h" className={c.h}>
          {COPY.studio.title}
        </h2>
        <p className={c.line}>{COPY.studio.line}</p>
        <Link href={LINKS.early} className={c.cta}>
          {COPY.studio.cta}
          <ArrowIcon />
        </Link>
      </div>
      <div className={`${c.scene} ${c.studio}`}>
        <ul className={c.plats} aria-label="Platforms">
          {PLATFORMS.map((p) => (
            <li key={p.name} data-now={p.when === "Today" ? "" : undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.logo}
                alt={p.name}
                width={p.w}
                height={p.h}
                loading="lazy"
              />
              <span>{p.when}</span>
            </li>
          ))}
        </ul>
        <i className={c.floor} aria-hidden />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={beat}
          className={c.stand}
          data-hop={beat >= 1 ? "" : undefined}
          src={`${PLUSH}/${beat >= 1 ? "p-hop" : "p-wave"}.webp`}
          alt={MASCOT_ALT}
          width={900}
          height={900}
        />
      </div>
    </>
  );
}
