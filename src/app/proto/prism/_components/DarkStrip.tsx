"use client";

import { useMemo, useState } from "react";
import { productImage } from "@/components/proto/catalog";
import { search } from "@/components/proto/search-engine";
import s from "../prism.module.css";
import { LensIcon } from "./icons";
import Img from "./Img";

/**
 * Squice's dark strip, filled by the engine: "sneakers not black" returns two
 * white pairs and leaves the black one out. The result tiles sit in their own
 * grid column, so the bar can never run under them at any width.
 */
export default function DarkStrip() {
  const outcome = useMemo(() => search("sneakers not black"), []);
  const [added, setAdded] = useState<Record<string, boolean>>({});

  return (
    <div className={`${s.strip} ${s.dark}`} aria-label="Growsearch, live on Shopify">
      <div className={s.stripMain}>
        <span className={`${s.eyebrow} ${s.warm} ${s.onDark}`}>
          <i />
          Growsearch · live on Shopify
        </span>
        <div className={s.stripBar}>
          <LensIcon />
          <span>{outcome.query}</span>
        </div>
        <div className={`${s.chips} ${s.stripChips}`}>
          {outcome.chips.map((c) => (
            <span key={c.label} className={`${s.chip} ${c.kind === "exclude" ? s.chipX : ""}`}>
              {c.label}
            </span>
          ))}
        </div>
        <div className={s.stripStat}>
          <b>{outcome.products.length}</b>
          <span>matches · the black pair left out, as asked</span>
        </div>
      </div>
      <div className={s.stripResults}>
        {outcome.products.map((p) => (
          <div key={p.id} className={s.card}>
            <div className={s.cardImg}>
              <Img src={productImage(p.id)} alt={p.name} />
            </div>
            <div className={s.cardName}>{p.name}</div>
            <div className={s.cardRow}>
              ${p.price}
              <button
                type="button"
                className={`${s.add} ${added[p.id] ? s.added : ""}`}
                aria-pressed={!!added[p.id]}
                onClick={() => setAdded((a) => ({ ...a, [p.id]: !a[p.id] }))}
              >
                {added[p.id] ? "Added" : "Add"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
