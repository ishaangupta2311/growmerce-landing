"use client";

import Link from "next/link";
import { productImage } from "@/components/proto/catalog";
import { search } from "@/components/proto/search-engine";
import { SEEDED_TERMS } from "@/components/proto/search-log";
import Reveal from "./Reveal";
import { ArrowIcon, LensIcon } from "./icons";
import { href } from "./routes";
import { Label } from "./ui";
import s from "./home.module.css";

/* Section 3: three glass cards that are UI, each fed by the engine. */

const RAIN = search("something warm for a rainy commute");
const TYPO = search("hedphones for the train");
const TOP = SEEDED_TERMS.slice(0, 3);
const MAX = Math.max(...TOP.map((t) => t.searches));

function Bar({ q }: { q: string }) {
  return (
    <div className="ln-bar">
      <LensIcon className="text-(--electric)" strokeWidth={2} />
      <span className="truncate">{q}</span>
      <span className="ln-go">
        <ArrowIcon strokeWidth={2.4} />
      </span>
    </div>
  );
}

export default function MeetGrowsearch() {
  return (
    <section className={`${s.meet} ${s.section}`} aria-labelledby="meet-title">
      <div className="ln-wrap">
        <Reveal className={s.head}>
          <h2 id="meet-title" className="ln-h2">
            Meet Growsearch.
          </h2>
          <p className="ln-body">Shoppers type like they talk. It finds the product.</p>
        </Reveal>

        <div className={s.cards}>
          <Reveal className={s.depth} style={{ "--d": 0, "--k": 1 } as React.CSSProperties}>
            <div className={`ln-glass ${s.meetCard}`}>
              <Bar q={RAIN.query} />
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {RAIN.chips.map((c) => (
                  <span key={c.label} className="ln-chip">
                    {c.label}
                  </span>
                ))}
                <span className="ln-chip is-quiet ml-auto">{RAIN.products.length} matches</span>
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {RAIN.products.slice(0, 3).map((p) => (
                  <div key={p.id} className="ln-tile">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={productImage(p.id)} alt={`${p.name}, ${p.colour}`} loading="lazy" />
                    <span className="ln-price">${p.price}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal className={s.depth} delay={120} style={{ "--d": 40, "--k": 0.6 } as React.CSSProperties}>
            <div className={`ln-glass ${s.meetCard}`}>
              <Bar q={TYPO.query} />
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {TYPO.chips.map((c) => (
                  <span key={c.label} className={`ln-chip ${c.kind === "fix" ? "is-fix" : ""}`}>
                    {c.label}
                  </span>
                ))}
              </div>
              {TYPO.products.slice(0, 1).map((p) => (
                <div key={p.id} className={s.wide}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={productImage(p.id)} alt={`${p.name}, ${p.colour}`} loading="lazy" />
                  <span className={s.wideName}>{p.name}</span>
                  <span className={s.widePrice}>${p.price}</span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal className={s.depth} delay={240} style={{ "--d": 80, "--k": 0.3 } as React.CSSProperties}>
            <div className={`ln-glass ${s.meetCard}`}>
              <Label dot>Demo store · top searches</Label>
              <div className={s.top}>
                {TOP.map((t) => (
                  <div key={t.term} className={s.topRow}>
                    <span className="truncate">{t.term}</span>
                    <b>{t.searches.toLocaleString()} searches</b>
                    <b>{t.carts} carts</b>
                    <span className={s.topBar} style={{ "--w": (t.searches / MAX) * 100 } as React.CSSProperties}>
                      <i />
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-12 flex justify-center" delay={200}>
          <Link href={href.growsearch} className="ln-pill ln-pill-ghost">
            See Growsearch
            <ArrowIcon className="size-4" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
