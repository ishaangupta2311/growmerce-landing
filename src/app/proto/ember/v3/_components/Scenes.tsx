import type { CSSProperties, ReactNode } from "react";
import { productImage, productThumb, type Product } from "@/components/proto/catalog";
import { search, type SearchOutcome } from "@/components/proto/search-engine";
import { IMG } from "../../../../(site)/_components/assets";
import { SearchIcon } from "../../../../(site)/_components/icons";
import PhotoPhone from "../../../../(site)/_components/PhotoPhone";
import { money } from "../../../../(site)/_components/ui";
import { SCENES, type SceneKey } from "../../../../(site)/_components/screen/copy";
import InView from "../../../../(site)/_components/screen/InView";
import Rail from "./Rail";
import { leftOut, notes, reasons, segments } from "../../../../(site)/_components/screen/reel";
import Screen from "../../../../(site)/_components/screen/Screen";
import v from "../../../../(site)/_components/screen/v3.module.css";

/* One letter every 30ms, after a short beat. */
const STEP = 30;
const LEAD = 200;

/**
 * The reel: four searches a shopper really types, each one a full scene. The
 * search bar is the headline. It types itself when the scene arrives, the
 * words it understood light up, and the answer is whatever the demo engine
 * returns for that sentence. Every scene is staged differently so the four
 * read as four shots, not four rows of a table.
 */
export default function Scenes() {
  return (
    <div className={v.reel}>
      <Rail />
      {SCENES.map((sc, i) => {
        const o = search(sc.query);
        const typed = LEAD + sc.query.length * STEP;
        return (
          <section key={sc.key} id={`scene-${sc.key}`} className={`${v.scene} ${v[`scene_${sc.key}`]}`} data-em-tone="ink">
            <div className={v.wrap}>
              <InView className={v.sceneHead} style={{ "--typed": `${typed}ms`, "--n": sc.query.length } as CSSProperties}>
                <p className={v.slate}>
                  <b>0{i + 1}</b>
                  {sc.slate}
                </p>
                <Bar o={o} />
                <ul className={v.notes} aria-label="What was understood">
                  {notes(o).map((n, k) => (
                    <li key={n.label} className={v.note} data-kind={n.kind} style={{ "--k": k } as CSSProperties}>
                      <b>{n.label}</b>
                      {n.text}
                    </li>
                  ))}
                </ul>
              </InView>
              <InView className={v.sceneBody}>
                <div className={v.sceneCopy}>
                  <h2 className={v.h2}>{sc.title}</h2>
                  <p className={v.body}>{sc.line}</p>
                </div>
                <div className={v.sceneArt}>{ART[sc.key](o)}</div>
              </InView>
            </div>
          </section>
        );
      })}
    </div>
  );
}

/** The giant search bar. Letters are separate spans so they can appear one at a time with opacity alone. */
function Bar({ o }: { o: SearchOutcome }) {
  const n = o.products.length;
  return (
    <div className={v.bar}>
      <SearchIcon className={v.barIcon} />
      <p className={v.q}>
        <span className={v.sr}>A shopper types: {o.query}</span>
        <span aria-hidden>
          {segments(o).map((seg) => {
            const letters = Array.from(seg.text).map((ch, k) => (
              <span key={k} className={v.ch} style={{ "--i": seg.start + k } as CSSProperties}>
                {ch}
              </span>
            ));
            return seg.kind ? (
              <span key={seg.start} className={v.seg} data-kind={seg.kind}>
                {letters}
              </span>
            ) : (
              <span key={seg.start}>{letters}</span>
            );
          })}
          <i className={v.caret} />
        </span>
      </p>
      <span className={v.barCount}>{o.recovery ? `${n} close matches` : `${n} found`}</span>
    </div>
  );
}

function Card({ p, k, sub, ghost, children }: { p: Product; k: number; sub?: string; ghost?: string; children?: ReactNode }) {
  return (
    <li className={`${v.card} ${ghost ? v.ghost : ""}`} style={{ "--k": k } as CSSProperties}>
      <div className={v.cardImg}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={productImage(p.id)} alt={p.name} loading="lazy" width={512} height={512} />
        {ghost ? <span className={v.cardOut}>{ghost}</span> : null}
      </div>
      <div className={v.cardText}>
        <span className={v.cardName}>{p.name}</span>
        <span className={v.cardPrice}>{money(p.price)}</span>
        {sub ? <span className={v.cardSub}>{sub}</span> : null}
      </div>
      {children}
    </li>
  );
}

const ART: Record<SceneKey, (o: SearchOutcome) => ReactNode> = {
  /* Four that fit the budget, fanned like cards in a hand; the two that
     don't are named underneath, small. */
  typo: (o) => {
    const over = leftOut("coffee gear", o.products);
    return (
      <>
        <ul className={`${v.cards} ${v.fan}`}>
          {o.products.map((p, k) => (
            <Card key={p.id} p={p} k={k} />
          ))}
        </ul>
        {over.length ? (
          <div className={v.shelf}>
            <span className={v.shelfK}>Over $50, so left on the shelf</span>
            <ul>
              {over.map((p) => (
                <li key={p.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={productThumb(p.id)} alt="" loading="lazy" width={256} height={256} />
                  {p.name} <s>{money(p.price)}</s>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </>
    );
  },
  /* The whole rail of linen shirts, in shelf order, with the white one
     still hanging there but switched off. */
  not: (o) => {
    const kept = new Set(o.products.map((p) => p.id));
    const all = search("linen shirt").products;
    return (
      <ul className={`${v.cards} ${v.hang}`}>
        {all.map((p, k) => (
          <Card key={p.id} p={p} k={k} sub={p.colour} ghost={kept.has(p.id) ? undefined : "Left out"} />
        ))}
      </ul>
    );
  },
  /* Three answers, each saying which of the shopper's needs it meets. */
  plain: (o) => (
    <ul className={`${v.cards} ${v.trio}`}>
      {o.products.map((p, k) => (
        <Card key={p.id} p={p} k={k}>
          <ul className={v.why}>
            {reasons(o, p).map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </Card>
      ))}
    </ul>
  ),
  /* A phone, because this is the moment a shopper would have left: the
     answer on screen, and the note the shop owner gets about it. */
  gap: (o) => {
    const f = IMG.phoneFrame;
    return (
      <div className={v.gapArt}>
        <div className={v.gapGlow} aria-hidden />
        <PhotoPhone className={v.gapPhone} src={f.src} width={f.w} height={f.h} corners={f.corners} screen={f.screen} radius={46} screenWidth={300} alt="A phone showing the closest drinks the shop does sell">
          <Screen outcome={o} layout="list" />
        </PhotoPhone>
        {o.recovery ? (
          <div className={v.memo}>
            <p className={v.memoK}>
              <i className={v.rec} aria-hidden />
              Saved for you
            </p>
            <p className={v.memoQ}>“{o.recovery.asked}”</p>
            <p className={v.memoLine}>Asked for. Not on your shelves yet.</p>
          </div>
        ) : null}
      </div>
    );
  },
};
