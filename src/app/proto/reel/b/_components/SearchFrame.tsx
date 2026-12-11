"use client";

import { productThumb } from "@/components/proto/catalog";
import { useDemoSearch } from "@/components/proto/useDemoSearch";
import { IMG } from "@/app/(site)/_components/assets";
import { SearchIcon } from "@/app/(site)/_components/icons";
import PhotoPhone from "@/app/(site)/_components/PhotoPhone";
import { money } from "@/app/(site)/_components/ui";
import { notes } from "@/app/(site)/_components/screen/reel";
import { useLive } from "./Board";
import { SEARCH } from "./copy";
import b from "../b.module.css";

/**
 * Frame 3: Growsearch. The hand and phone from Search Reel, in daylight. The
 * phone types real, messy searches into the demo engine and shows what comes
 * back; the pencil notes beside it are the engine's own readings of the
 * sentence. It holds still while the frame is not live.
 */
export default function SearchFrame() {
  const live = useLive(2);
  const { state } = useDemoSearch({ samples: SEARCH.queries, paused: !live, log: false, dwell: 3600 });
  const o = state.outcome;
  const typing = state.phase === "typing";
  const read = o && state.phase === "ai" ? notes(o) : [];
  const hand = IMG.handPhone;
  return (
    <div className={b.search}>
      <i className={b.searchSun} aria-hidden />
      <PhotoPhone className={b.hand} src={hand.src} width={hand.w} height={hand.h} corners={hand.corners} screen={hand.screen} radius={38} screenWidth={270} alt="A hand holding up a phone that is searching an online store">
        <div className={b.scr} data-stale={typing ? "" : undefined}>
          <div className={b.scrBar}>
            <SearchIcon />
            <span>{state.input || o?.query}</span>
            {typing ? <i className={b.caret} aria-hidden /> : null}
          </div>
          {o ? (
            <>
              <p className={b.scrMsg} data-recover={o.recovery ? "" : undefined}>
                {o.message}
              </p>
              <ul className={b.scrGrid}>
                {o.products.slice(0, 4).map((p, i) => (
                  <li key={`${o.query}-${p.id}`} style={{ animationDelay: `${i * 70}ms` }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={productThumb(p.id)} alt="" width={256} height={256} />
                    <span>{p.name}</span>
                    <b>{money(p.price)}</b>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      </PhotoPhone>
      <div className={b.notes} aria-hidden>
        <p className={b.notesK}>What it read</p>
        {o && read.length ? (
          <ul key={o.query}>
            {read.map((n, i) => (
              <li key={n.label} style={{ animationDelay: `${i * 110}ms` }}>
                <b>{n.label}</b>
                {n.text}
              </li>
            ))}
            <li style={{ animationDelay: `${read.length * 110}ms` }}>
              <b>Found</b>
              {o.products.length} in stock
            </li>
          </ul>
        ) : (
          <p className={b.notesWait}>Reading…</p>
        )}
      </div>
    </div>
  );
}
