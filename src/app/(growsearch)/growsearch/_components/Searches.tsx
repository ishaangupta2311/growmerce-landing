import type { CSSProperties, ReactNode } from "react";
import { productImage, productThumb, type Product } from "@/components/proto/catalog";
import { search, type SearchOutcome } from "@/components/proto/search-engine";
import { IMG } from "../../../(site)/_components/assets";
import { SearchIcon } from "../../../(site)/_components/icons";
import PhotoPhone from "../../../(site)/_components/PhotoPhone";
import { money } from "../../../(site)/_components/ui";
import InView from "../../../(site)/_components/screen/InView";
import { leftOut, notes, reasons, segments } from "../../../(site)/_components/screen/reel";
import Screen from "../../../(site)/_components/screen/Screen";
import { Slate } from "../../../(site)/_tools/bits";
import Play from "../../../(site)/_tools/Play";
import { SEARCHES, type SceneKey } from "./copy";
import t from "../../../(site)/_tools/tools.module.css";
import g from "../growsearch.module.css";

/* One letter every 30ms, after a short beat. */
const STEP = 30;
const LEAD = 200;

/**
 * Four searches a shopper really types, each one a full scene, in daylight.
 * The search bar is the headline: it types itself when the scene arrives,
 * the words it understood are underlined, and the answer is whatever the
 * demo engine returns for that sentence. The staging is the Search Reel's
 * (v3 Scenes.tsx): a fan of cards, a rail of shirts, three with reasons, a
 * phone.
 */
export default function Searches() {
  return (
    <>
      {SEARCHES.map((sc, i) => {
        const o = search(sc.query);
        const typed = LEAD + sc.query.length * STEP;
        return (
          <Play key={sc.key} id={sc.id} className={`${t.scene} ${i % 2 ? t.sand : ""} ${g[`scene_${sc.key}`]}`}>
            <div className={t.wrap}>
              <InView className={g.sceneHead} style={{ "--typed": `${typed}ms`, "--n": sc.query.length } as CSSProperties}>
                <Slate n={`0${i + 1}`}>{sc.name}</Slate>
                <Bar o={o} />
                <ul className={g.notes} aria-label="What was understood">
                  {notes(o).map((n, k) => (
                    <li key={n.label} className={g.note} data-kind={n.kind} style={{ "--k": k } as CSSProperties}>
                      <b>{n.label}</b>
                      {n.text}
                    </li>
                  ))}
                </ul>
              </InView>
              <InView className={g.sceneBody}>
                <div className={g.sceneCopy}>
                  <h2 className={t.h2}>{sc.title}</h2>
                  <p className={g.sceneSub}>{sc.sub}</p>
                  {sc.lines.map((l) => (
                    <p key={l} className={t.line}>
                      {l}
                    </p>
                  ))}
                </div>
                <div className={g.sceneArt}>{ART[sc.key](o)}</div>
              </InView>
            </div>
          </Play>
        );
      })}
    </>
  );
}

/** The giant search bar. Letters are separate spans so they can appear one at a time with opacity alone. */
function Bar({ o }: { o: SearchOutcome }) {
  const n = o.products.length;
  return (
    <div className={g.bar}>
      <SearchIcon className={g.barIcon} />
      <p className={g.q}>
        <span className={t.sr}>A shopper types: {o.query}</span>
        <span aria-hidden>
          {segments(o).map((seg) => {
            const letters = Array.from(seg.text).map((ch, k) => (
              <span key={k} className={g.ch} style={{ "--i": seg.start + k } as CSSProperties}>
                {ch}
              </span>
            ));
            return seg.kind ? (
              <span key={seg.start} className={g.seg} data-kind={seg.kind}>
                {letters}
              </span>
            ) : (
              <span key={seg.start}>{letters}</span>
            );
          })}
          <i className={g.caret} />
        </span>
      </p>
      <span className={g.barCount}>{o.recovery ? `${n} close matches` : `${n} found`}</span>
    </div>
  );
}

function Card({ p, k, sub, ghost, children }: { p: Product; k: number; sub?: string; ghost?: string; children?: ReactNode }) {
  return (
    <li className={`${g.card} ${ghost ? g.ghost : ""}`} style={{ "--k": k } as CSSProperties}>
      <div className={g.cardImg}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={productImage(p.id)} alt={p.name} loading="lazy" width={512} height={512} />
        {ghost ? <span className={g.cardOut}>{ghost}</span> : null}
      </div>
      <div className={g.cardText}>
        <span className={g.cardName}>{p.name}</span>
        <span className={g.cardPrice}>{money(p.price)}</span>
        {sub ? <span className={g.cardSub}>{sub}</span> : null}
      </div>
      {children}
    </li>
  );
}

const ART: Record<SceneKey, (o: SearchOutcome) => ReactNode> = {
  /* Four that fit the budget, fanned like cards in a hand; the two that don't are named underneath, small. */
  typo: (o) => {
    const over = leftOut("coffee gear", o.products);
    return (
      <>
        <ul className={`${g.cards} ${g.fan}`}>
          {o.products.map((p, k) => (
            <Card key={p.id} p={p} k={k} />
          ))}
        </ul>
        {over.length ? (
          <div className={g.shelf}>
            <span className={g.shelfK}>Over $50, so left on the shelf</span>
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
  /* The whole rail of linen shirts, in shelf order, with the white one still hanging there but switched off. */
  not: (o) => {
    const kept = new Set(o.products.map((p) => p.id));
    const all = search("linen shirt").products;
    return (
      <ul className={`${g.cards} ${g.hang}`}>
        {all.map((p, k) => (
          <Card key={p.id} p={p} k={k} sub={p.colour} ghost={kept.has(p.id) ? undefined : "Left out"} />
        ))}
      </ul>
    );
  },
  /* Three answers, each saying which of the shopper's needs it meets. */
  plain: (o) => (
    <ul className={`${g.cards} ${g.trio}`}>
      {o.products.map((p, k) => (
        <Card key={p.id} p={p} k={k}>
          <ul className={g.why}>
            {reasons(o, p).map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </Card>
      ))}
    </ul>
  ),
  /* A phone, because this is the moment a shopper would have left: the answer on screen, and the note the owner gets about it. */
  gap: (o) => {
    const f = IMG.phoneFrame;
    return (
      <div className={g.gapArt}>
        <div className={g.gapGlow} aria-hidden />
        <PhotoPhone className={g.gapPhone} src={f.src} width={f.w} height={f.h} corners={f.corners} screen={f.screen} radius={46} screenWidth={300} alt="A phone showing the closest drinks the shop does sell">
          <Screen outcome={o} layout="list" />
        </PhotoPhone>
        {o.recovery ? (
          <div className={g.memo}>
            <p className={g.memoK}>
              Saved for you
            </p>
            <p className={g.memoQ}>“{o.recovery.asked}”</p>
            <p className={g.memoLine}>Asked for. Not on your shelves yet.</p>
          </div>
        ) : null}
      </div>
    );
  },
};
