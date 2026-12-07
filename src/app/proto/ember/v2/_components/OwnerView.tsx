"use client";

import { SEEDED_TERMS } from "@/components/proto/search-log";
import Reveal from "../../_components/Reveal";
import s from "../../../../(site)/_components/ember.module.css";
import Em from "./Em";
import v from "../v2.module.css";

const fmt = (n: number) => n.toLocaleString("en-US");

/**
 * The store owner's side: what shoppers searched for, and the one thing they
 * asked for that the store does not stock. The numbers are the seeded demo
 * store's (search-log.ts) and are labelled as such; "carts" is add-to-carts.
 */
export default function OwnerView() {
  const rows = SEEDED_TERMS.filter((t) => ["linen shirt", "gift for a coffee lover", "rain jacket", "kava drinks"].includes(t.term));
  const max = Math.max(...rows.map((t) => t.searches));
  const missing = rows.find((t) => t.zero);

  return (
    <section className={`${s.inkSec} ${s.secPad} ${s.clipX} ${v.own}`} data-em-tone="ink">
      <div className={`${s.wrap} ${v.split} ${v.splitFlip}`}>
        <div>
          <p className={s.kicker}>03 / Your side</p>
          <h2 className={v.h2}>
            See what shoppers <Em tone="warm">wanted.</Em>
          </h2>
          <p className={v.body}>Every search is saved for you: what people looked for, what they added to cart, and what you don&apos;t stock yet.</p>
        </div>

        <div className={v.board}>
          <Reveal className={v.boardCard}>
            <div className={s.cardK}>
              <i className={s.cardDot} />
              Top searches
              <span className={s.demoTag}>Demo store</span>
            </div>
            <div className={s.momTable}>
              <div className={`${s.momRow} ${s.momHead}`}>
                <span aria-hidden />
                <span>searches</span>
                <span>carts</span>
              </div>
              {rows.map((t) => (
                <div key={t.term} className={`${s.momRow} ${t.zero ? s.momRowZero : ""}`}>
                  <span>{t.term}</span>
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
          {missing ? (
            <Reveal from="right" delay={320} className={v.noteWrap}>
              <div className={v.note}>
                <span className={v.noteK}>Asked for. Not on your shelves.</span>
                <b>{missing.term}</b>
                <span className={v.noteLine}>{fmt(missing.searches)} searches this month</span>
              </div>
            </Reveal>
          ) : null}
        </div>
      </div>
    </section>
  );
}
