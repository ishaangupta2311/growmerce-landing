"use client";

import { productImage } from "@/components/proto/catalog";
import { refine, search, type SearchOutcome } from "@/components/proto/search-engine";
import PhoneFrame from "./PhoneFrame";
import Reveal from "./Reveal";
import { ArrowIcon, LensIcon } from "./icons";
import s from "./gs.module.css";

/* Section 2: three phones, three moments, under ten words each. The phones
   are cropped below the second row of results, so a screen never ends in a
   blank half; tiles are cut-out and price, like the home cards, to keep the
   page inside its word budget. */

const GIFT = search("gift for someone who loves coffee");
const MOMENTS: { h: string; p: string; o: SearchOutcome; q: string; bubble?: boolean }[] = [
  {
    h: "Say it how you'd say it.",
    p: "Price, colour, “not white”: it reads the whole sentence.",
    o: search("linen shirt but not white"),
    q: "linen shirt but not white",
  },
  {
    h: "Never a dead end.",
    p: "Typos fixed. Unstocked things go to the nearest shelf.",
    o: search("kava drinks"),
    q: "kava drinks",
    bubble: true,
  },
  {
    h: "Narrow by talking.",
    p: "Follow up like in a shop: “only under $30”.",
    o: refine(GIFT, "only under $30"),
    q: "only under $30",
  },
];

function Screen({ o, q, bubble }: { o: SearchOutcome; q: string; bubble?: boolean }) {
  return (
    <>
      <div className={s.store}>
        <i />
        <i style={{ width: 28 }} />
      </div>
      <div className={s.pBar}>
        <LensIcon strokeWidth={2} />
        <span className="truncate">{q}</span>
        <span className={s.go}>
          <ArrowIcon strokeWidth={2.4} />
        </span>
      </div>
      {bubble ? (
        <p className={s.pBubble}>{o.message}</p>
      ) : (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {o.chips.map((c) => (
            <span key={c.label} className={`ln-chip ${c.kind === "exclude" ? "is-x" : c.kind === "fix" || c.kind === "concept" ? "is-fix" : ""}`}>
              {c.label}
            </span>
          ))}
        </div>
      )}
      <div className={s.pGrid}>
        {o.products.slice(0, 4).map((p) => (
          <div key={p.id} className={s.pTile}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={productImage(p.id)} alt={`${p.name}, ${p.colour}`} loading="lazy" />
            <span>${p.price}</span>
          </div>
        ))}
      </div>
    </>
  );
}

export default function Moments() {
  return (
    <section className={`ln-paper ${s.section}`} aria-labelledby="moments-title">
      <div className="ln-wrap">
        <Reveal className={s.head}>
          <h2 id="moments-title" className="ln-h2">
            Three moments.
          </h2>
        </Reveal>
        <div className={s.snap}>
          {MOMENTS.map((m, i) => (
            <Reveal key={m.h} className={s.moment} delay={i * 120}>
              <div className={s.phoneClip}>
                <PhoneFrame>
                  <Screen o={m.o} q={m.q} bubble={m.bubble} />
                </PhoneFrame>
              </div>
              <div className={s.momentText}>
                <h3>{m.h}</h3>
                <p>{m.p}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
