"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CATEGORY_LABEL, PRODUCTS, productThumb, type Category } from "@/components/proto/catalog";
import { href } from "../../_components/data";
import { useOnScreen, useReducedMotion, useScrollProgress } from "../../_components/hooks";
import { SearchIcon } from "../../_components/icons";
import Mascot3D from "../_tools/Mascot3D";
import { HERO } from "./copy";
import a from "./home.module.css";

const PLUSH = "/r2/reel/plush";
/* The lights-off windows use greyscale, dimmed copies of the thumbnails, made
   once (public/proto/catalog/256-dark): a CSS filter on sixty drifting images
   made Safari redraw them every frame. */
const darkThumb = (id: string) => `/proto/catalog/256-dark/${id}.webp`;

/* The shops on the film: one per shelf of the demo catalogue, three things in
   each window. Their signs are the catalogue's own shelf names, not anybody's
   brand. */
const SHELVES: Category[] = ["coffee", "footwear", "skincare", "audio", "knitwear", "bags", "outerwear", "drinks", "shirts", "home"];
const SHOPS = SHELVES.map((c) => ({ key: c, sign: CATEGORY_LABEL[c], goods: PRODUCTS.filter((p) => p.category === c).slice(0, 3) })).filter((s) => s.goods.length === 3);

/** How often the plush hops: about once for every shop that passes it. */
const HOP_MS = 6800;
const FACES = ["happy", "wink", "happy", "surprised"] as const;

/**
 * The title card, as a studio ident. A strip of film runs across the frame,
 * every frame of it an online shop. It comes in from the right with the
 * lights off and nobody in; it passes the studio's plush, standing in front
 * of a low sun, and leaves on the left lit and staffed. The company in one
 * picture: it works on every shop, not in one product.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const gate = useRef<HTMLDivElement>(null);
  const live = useOnScreen(gate, "60px");
  const reduced = useReducedMotion();
  const sun = useRef<HTMLDivElement>(null);
  /* Written on the sun, the one thing that reads it: set on the section, it would restyle the whole hero every scroll frame. */
  const onScroll = useCallback((p: number) => sun.current?.style.setProperty("--p", p.toFixed(4)), []);
  useScrollProgress(root, "leave", onScroll);

  /* One hop per passing shop, and a new face with it. */
  const [hops, setHops] = useState(0);
  useEffect(() => {
    if (!live || reduced) return;
    const id = window.setInterval(() => setHops((n) => n + 1), HOP_MS);
    return () => window.clearInterval(id);
  }, [live, reduced]);

  return (
    <section ref={root} id="sc-title" className={a.hero} data-em-tone="bone" data-live={live ? "" : undefined}>
      <div ref={sun} className={a.heroSun} aria-hidden />
      <div className={a.heroCopy}>
        <p className={a.slate}>
          <i className={a.rec} aria-hidden />
          <span>{HERO.slate}</span>
        </p>
        <h1 className={a.h1}>
          AI staff for <em>every</em> online store.
        </h1>
        <p className={a.lede}>{HERO.line}</p>
        <div className={a.ctas}>
          <Link href={href.contact} className={a.pill}>
            Get early access
          </Link>
          <a href="#sc-agent" className={a.cue}>
            Play the reel <i aria-hidden>↓</i>
          </a>
        </div>
      </div>

      <div ref={gate} className={a.gate}>
        <div className={a.film} aria-hidden>
          <div className={a.filmDark}>
            <Strip />
          </div>
          <div className={a.filmLit}>
            <Strip lit />
          </div>
          <i className={a.filmGate} />
        </div>
        {/* MASCOT-3D SLOT, filled: the studio's character, live. It is the
            page's one WebGL canvas; every other plush on this page is a
            photo from the kit. */}
        <Mascot3D
          className={a.star}
          still={`${PLUSH}/p-wave.webp`}
          alt="The Growmerce plush, a little white shop wearing a headset, standing in front of a strip of film. Each frame of the film is an online shop; the ones that have passed it are lit."
          greet
          eager
          on={live}
          expression={FACES[hops % FACES.length]}
          action={hops ? "hop" : "idle"}
          actionKey={hops}
        />
        <div className={a.finder} aria-hidden>
          <i />
          <i />
          <i />
          <i />
        </div>
        <p className={a.timecode} aria-hidden>
          <i className={a.rec} />
          <Timecode live={live} />
        </p>
        <p className={a.take} aria-hidden>
          Scene 00 · Take 1
        </p>
      </div>
    </section>
  );
}

/** The film itself: the shops twice over, so the loop has no seam. */
function Strip({ lit = false }: { lit?: boolean }) {
  return (
    <ul className={a.strip} data-lit={lit ? "" : undefined}>
      {[...SHOPS, ...SHOPS].map((s, i) => (
        <li key={`${s.key}-${i}`} className={a.shop}>
          <i className={a.awning} />
          <span className={a.shopBar}>
            <b>{s.sign}</b>
            <span className={a.shopSearch}>
              <SearchIcon />
              <i />
            </span>
          </span>
          <span className={a.shopShelf}>
            {s.goods.map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={p.id} src={lit ? productThumb(p.id) : darkThumb(p.id)} alt="" width={256} height={256} loading="eager" decoding="async" />
            ))}
          </span>
          <span className={a.shopSign}>{lit ? "Staffed" : "Nobody in"}</span>
          {lit ? (
            <span className={a.shopStaff}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${PLUSH}/e-happy.webp`} alt="" width={900} height={900} />
            </span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

/** A running film timecode, written straight to the DOM twelve times a second while the shot is on screen. */
function Timecode({ live }: { live: boolean }) {
  const el = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!live || reduced) return;
    const t0 = performance.now();
    const pad = (n: number) => String(n).padStart(2, "0");
    const id = window.setInterval(() => {
      const f = Math.floor(((performance.now() - t0) / 1000) * 24);
      if (el.current) el.current.textContent = `00:${pad(Math.floor(f / 1440) % 60)}:${pad(Math.floor(f / 24) % 60)}:${pad(f % 24)}`;
    }, 83);
    return () => window.clearInterval(id);
  }, [live, reduced]);
  return <span ref={el}>00:00:00:00</span>;
}
