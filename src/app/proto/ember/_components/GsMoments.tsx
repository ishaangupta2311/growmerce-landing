"use client";

import { useMemo } from "react";
import { refine, search } from "@/components/proto/search-engine";
import BrightenText from "./BrightenText";
import Reveal from "./Reveal";
import { BarLine, Chips, Thumb, money } from "../../../(site)/_components/ui";
import s from "../../../(site)/_components/ember.module.css";

/** Three statements in smoke→sand, each with a small engine-true card. */
export default function GsMoments() {
  const coffee = useMemo(() => search("gift for someone who loves coffee"), []);
  const kava = useMemo(() => search("kava drinks"), []);
  const narrowed = useMemo(() => refine(search("gift for someone who loves coffee"), "only under $30"), []);

  const rows = [
    {
      h: "Say it how you'd say it.",
      p: "It reads the whole sentence.",
      card: (
        <>
          <BarLine query={coffee.query} count={`${coffee.products.length} matches`} />
          <div className={s.momTiles}>
            {coffee.products.slice(0, 3).map((p) => (
              <div key={p.id} className={s.momTile}>
                <Thumb product={p} />
                <div className={s.momMeta}>
                  <span>{money(p.price)}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      ),
    },
    {
      h: "Never a dead end.",
      p: "Typos fixed. Not stocked? The nearest shelf.",
      card: (
        <>
          <BarLine query={kava.query} count={`${kava.products.length} near`} />
          <Chips chips={kava.chips.filter((c) => c.kind === "concept")} onInk />
          <div className={s.momTiles}>
            {kava.products.slice(0, 3).map((p) => (
              <div key={p.id} className={s.momTile}>
                <Thumb product={p} />
                <div className={s.momMeta}>
                  <span>{money(p.price)}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      ),
    },
    {
      h: "Narrow by talking.",
      p: "Follow up, like talking to staff.",
      card: (
        <>
          <Chips chips={narrowed.chips} onInk />
          <BarLine query="only under $30" count={`${narrowed.products.length} left`} className={s.momFollow} />
          <div className={s.momTiles}>
            {narrowed.products.slice(0, 3).map((p) => (
              <div key={p.id} className={s.momTile}>
                <Thumb product={p} />
                <div className={s.momMeta}>
                  <span>{money(p.price)}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      ),
    },
  ];

  return (
    <section className={`${s.inkSec} ${s.clipX}`} data-em-tone="ink" style={{ paddingBottom: "clamp(84px, 9.5vw, 136px)" }}>
      <div className={s.wrap}>
        {rows.map((r, i) => (
          <div key={r.h} className={s.gsMom}>
            <div>
              <p className={s.kicker}>0{i + 2}</p>
              <BrightenText as="h2" className={`${s.gsMomH}`} text={r.h} />
              <p className={s.gsMomP}>{r.p}</p>
            </div>
            <Reveal className={s.gsMomCard} from="right">
              {r.card}
            </Reveal>
          </div>
        ))}
      </div>
    </section>
  );
}
