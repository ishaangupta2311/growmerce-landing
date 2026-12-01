"use client";

import { productImage } from "@/components/proto/catalog";
import { useDemoSearch } from "@/components/proto/useDemoSearch";
import s from "../prism.module.css";
import { LensIcon } from "./icons";
import Img from "./Img";

const SAMPLES = ["linen shirt but not white", "gift for someone who loves coffee", "hedphones for the train", "something warm for a rainy commute"];

/**
 * The shop's search screen at a phone's native 390×844, drawn by the same
 * engine as the live panel. It types itself only while on screen, so a
 * phone nobody is looking at never changes.
 */
export default function PhoneScreen({ active }: { active: boolean }) {
  const { state } = useDemoSearch({ samples: SAMPLES, paused: !active, log: false, dwell: 3800 });
  const o = state.outcome;
  const show = state.phase === "native" || state.phase === "ai";
  const ai = state.phase === "ai";

  return (
    <div className={s.phoneUi} aria-hidden>
      <div className={s.uiTop}>
        <span>9:41</span>
        <span className={s.mono} style={{ color: "var(--mauve)" }}>
          Demo store
        </span>
      </div>
      <div className={s.uiBar}>
        <LensIcon />
        <span>
          {state.input || (state.phase === "idle" ? "Search" : "")}
          {state.phase === "typing" ? <i className={s.caret} /> : null}
        </span>
      </div>
      <div className={`${s.chips} ${s.uiChips}`} style={{ minHeight: 28 }}>
        {ai && o
          ? o.chips.slice(0, 3).map((c) => (
              <span key={c.label} className={`${s.chip} ${s.chipLight} ${c.kind === "exclude" ? s.chipLightX : ""}`}>
                {c.label}
              </span>
            ))
          : null}
      </div>
      <p className={s.uiMsg}>{ai && o ? <b>{o.message}</b> : null}</p>
      {show && o ? (
        o.products.length ? (
          <div className={s.uiGrid}>
            {o.products.slice(0, 4).map((p) => (
              <div key={p.id} className={s.uiCard}>
                <div className={s.cardImg}>
                  <Img src={productImage(p.id)} alt={p.name} />
                </div>
                <div className={s.cardName}>{p.name}</div>
                <div className={s.cardRow}>
                  ${p.price}
                  <span className={s.add}>Add</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={s.uiEmpty}>{o.message}</div>
        )
      ) : (
        <div className={s.uiEmpty}>Type the way you talk.</div>
      )}
    </div>
  );
}
