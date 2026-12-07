"use client";

import { useMemo } from "react";
import { productImage } from "@/components/proto/catalog";
import { search } from "@/components/proto/search-engine";
import { SEEDED_TERMS } from "@/components/proto/search-log";
import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import s from "../prism.module.css";
import CountUp from "./CountUp";
import { BarsIcon, BubbleIcon, LensIcon, WaveIcon } from "./icons";
import Img from "./Img";
import PlatformMarks from "./PlatformMarks";
import Reveal from "./Reveal";
import Thumbs from "./Thumbs";

type Art = Partial<Record<string, string>>;

/* Shirt cut-outs laid out as a flat-lay until P-05 arrives. */
const LAY = [
  { left: "6%", top: "8%", rotate: -8 },
  { left: "48%", top: "14%", rotate: 6 },
  { left: "10%", top: "46%", rotate: 5 },
  { left: "50%", top: "50%", rotate: -5 },
];

/* The three on the bench: store-wide tools, beyond the search bar. */
const SOON = [
  { name: "Store-wide assistant", Icon: BubbleIcon, art: "P-03b" },
  { name: "Store-wide analytics", Icon: BarsIcon, art: "P-03d" },
  { name: "Voice shopping", Icon: WaveIcon, art: "P-03c" },
];

/** Six tiles, UI only, twelve words a tile at most. */
export default function Bento({ art }: { art: Art }) {
  const kava = useMemo(() => search("kava drinks"), []);
  const linen = useMemo(() => search("linen shirt but not white"), []);
  const top = useMemo(
    () =>
      ["linen shirt", "gift for a coffee lover", "kava drinks"]
        .map((t) => SEEDED_TERMS.find((x) => x.term === t))
        .filter((x): x is NonNullable<typeof x> => !!x),
    [],
  );

  return (
    <section className={s.section} id="lineup">
      <div className={s.wrap}>
        <Reveal className={s.head}>
          <span className={s.eyebrow}>
            <i />
            The lineup
          </span>
          <h2 className={`${s.display} ${s.h2} ${s.headTitle}`}>One studio. A shelf of tools.</h2>
        </Reveal>

        <div className={s.bento}>
          {/* (a) never a dead end: the words in one column, the thumbnails in another, so they never overlap */}
          <Reveal className={`${s.tile} ${s.tA} ${s.glass} ${s.lift}`}>
            <div className={s.tileText}>
              <h3 className={s.tileTitle} style={{ marginTop: 0 }}>
                Never a dead end.
              </h3>
              <div className={s.tileBar}>
                <LensIcon />
                <span>{kava.query}</span>
              </div>
              <p className={s.tileMsg}>
                <b>{kava.message}</b>
              </p>
            </div>
            <Thumbs products={kava.products} className={s.tileSide} />
          </Reveal>

          {/* (b) the flat-lay */}
          <Reveal delay={60} className={`${s.tile} ${s.tB} ${s.glass} ${s.lift}`} style={{ padding: 0 }}>
            <div className={s.flatlay}>
              {art["P-05"] ? (
                <Img className={s.flatlayPhoto} src={art["P-05"]} alt="Four folded linen shirts on a lavender surface" />
              ) : (
                linen.products.slice(0, 4).map((p, i) => (
                  <Img key={p.id} className={s.flatlayCut} src={productImage(p.id)} alt={`${p.name}, ${p.colour}`} style={{ left: LAY[i].left, top: LAY[i].top, transform: `rotate(${LAY[i].rotate}deg)` }} />
                ))
              )}
            </div>
            <div className={s.tileFoot}>
              <div className={s.chips}>
                {linen.chips.map((c) => (
                  <span key={c.label} className={`${s.chip} ${s.chipLight} ${c.kind === "exclude" ? s.chipLightX : ""}`}>
                    {c.label}
                  </span>
                ))}
              </div>
              <span className={s.matches}>{linen.products.length} matches</span>
            </div>
          </Reveal>

          {/* (c) top searches, dark; seeded numbers, labelled as the demo store's */}
          <Reveal delay={120} className={`${s.tile} ${s.tC} ${s.dark} ${s.lift}`}>
            <span className={`${s.eyebrow} ${s.warm} ${s.onDark}`}>
              <i />
              Top searches · demo store
            </span>
            <div className={s.terms}>
              {top.map((t) => (
                <div key={t.term} className={s.term}>
                  <span>{t.term}</span>
                  {t.zero ? (
                    <span className={`${s.termN} ${s.termZero}`}>
                      0<small>results · recovered</small>
                    </span>
                  ) : (
                    <span className={s.termN}>
                      <CountUp value={t.carts} />
                      <small>carts</small>
                    </span>
                  )}
                </div>
              ))}
            </div>
          </Reveal>

          {/* (d) next on the bench */}
          <Reveal delay={180} className={`${s.tile} ${s.tD} ${s.glass} ${s.lift}`}>
            <div className={s.tileHead}>
              <h3 className={s.tileTitle} style={{ marginTop: 0 }}>
                Assistant · Analytics · Voice
              </h3>
              <span className={s.tag}>soon</span>
            </div>
            <p className={s.tileMsg} style={{ marginTop: 8 }}>
              Store-wide, beyond the search bar.
            </p>
            <div className={s.cubeRow}>
              {SOON.map((t) => (
                <div key={t.name} className={s.cubeSm} title={t.name}>
                  {art[t.art] ? <Img src={art[t.art]} alt={t.name} /> : <t.Icon />}
                </div>
              ))}
            </div>
          </Reveal>

          {/* (e) install */}
          <Reveal delay={240} className={`${s.tile} ${s.tE} ${s.irisTile} ${s.lift}`}>
            <div className={s.tileRow}>
              <h3 className={s.tileTitle}>Installs in minutes.</h3>
              <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className={s.badge}>
                <Img src="/img/logos/shopify-bag.svg" alt="" />
                <span>
                  <small>Available on the</small>
                  <b>Shopify App Store</b>
                </span>
              </a>
            </div>
          </Reveal>

          {/* (f) platforms */}
          <Reveal delay={300} className={`${s.tile} ${s.tF} ${s.glass} ${s.lift}`}>
            <h3 className={s.tileTitle} style={{ marginTop: 0, fontSize: 22 }}>
              WooCommerce and BigCommerce next.
            </h3>
            <PlatformMarks className={s.tilePlatforms} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
