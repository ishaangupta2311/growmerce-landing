"use client";

import { useMemo } from "react";
import { search } from "@/components/proto/search-engine";
import { SEEDED_TERMS } from "@/components/proto/search-log";
import Reveal from "./Reveal";
import { BarLine, Chips, SectionHead, Thumb, money } from "../../../(site)/_components/ui";
import s from "../../../(site)/_components/ember.module.css";

/** Three warm-glass cards, UI only: understands / fixes the typo / the receipts. */
export default function Moments() {
  const skincare = useMemo(() => search("skincare under $20"), []);
  const typo = useMemo(() => search("hedphones for the train"), []);
  const top = SEEDED_TERMS.filter((t) => ["linen shirt", "rain jacket", "kava drinks"].includes(t.term));
  const max = Math.max(...top.map((t) => t.searches));
  const fmt = (n: number) => n.toLocaleString("en-US");

  return (
    <section className={`${s.inkSec} ${s.secPad} ${s.clipX}`} data-em-tone="ink" style={{ paddingTop: 0 }}>
      <div className={s.wrap}>
        <SectionHead
          kicker="03 / Moments"
          title={
            <>
              Understands. Never <span className={s.nowrap}>dead-ends.</span> Shows the receipts.
            </>
          }
        />
        <ul className={s.momGrid} style={{ listStyle: "none", margin: 0, padding: 0 }}>
          <Reveal as="li" from="right" className={s.momCard}>
            <div className={s.momK}>
              <i className={s.cardDot} />
              01
            </div>
            <BarLine query={skincare.query} count={`${skincare.products.length} matches`} />
            <Chips chips={skincare.chips} onInk />
            <div className={s.momTiles}>
              {skincare.products.slice(0, 3).map((p) => (
                <div key={p.id} className={s.momTile}>
                  <Thumb product={p} />
                  <div className={s.momMeta}>
                    <span>{money(p.price)}</span>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal as="li" from="right" delay={120} className={s.momCard}>
            <div className={s.momK}>
              <i className={s.cardDot} />
              02
            </div>
            <BarLine query={typo.query} count={`${typo.products.length} match`} />
            <Chips chips={typo.chips.filter((c) => c.kind === "fix")} onInk />
            <div className={s.momTiles}>
              {typo.products.slice(0, 1).map((p) => (
                <div key={p.id} className={`${s.momTile} ${s.momTileWide}`}>
                  <Thumb product={p} />
                  <div className={`${s.momMeta} ${s.momMetaStack}`}>
                    <b>{p.name}</b>
                    <span>{money(p.price)}</span>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal as="li" from="right" delay={240} className={s.momCard}>
            <div className={s.momK}>
              <i className={s.cardDot} />
              03 · Top searches
              <span className={s.demoTag}>Demo store</span>
            </div>
            <div className={s.momTable}>
              <div className={`${s.momRow} ${s.momHead}`}>
                <span aria-hidden />
                <span>searches</span>
                <span>carts</span>
              </div>
              {top.map((t) => (
                <div key={t.term} className={`${s.momRow} ${t.zero ? s.momRowZero : ""}`}>
                  <span>
                    {t.term}
                    {t.zero ? <span className={s.dashZero}>zero</span> : null}
                  </span>
                  <span className={s.mono}>
                    {fmt(t.searches)}
                    <span className={s.srOnly}> searches</span>
                  </span>
                  <span className={s.mono}>
                    {fmt(t.carts)}
                    <span className={s.srOnly}> carts</span>
                  </span>
                  <div className={s.momBarTrack}>
                    <div className={s.momBarFill} style={{ width: `${Math.round((t.searches / max) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </ul>
      </div>
    </section>
  );
}
