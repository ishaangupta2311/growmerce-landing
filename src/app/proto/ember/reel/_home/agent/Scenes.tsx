"use client";

import type { ReactNode } from "react";
import { AGENT_FILM as F, AGENT_SCENES as S, CUTOUT } from "../copy";
import Carousel from "./Carousel";
import p from "../problems.module.css";

/** How long each problem faces the visitor, in ms. */
const DWELL_MS = 4200;

/**
 * "Animation": each card is a window on a made-up store, with the problem
 * restaged in it from the demo catalogue's own products. No footage and no
 * outside brands; every word and product is in copy.ts (AGENT_SCENES).
 */
export default function AgentScenes() {
  return (
    <Carousel kind="scenes" dwell={DWELL_MS}>
      {(i) => (
        <div className={p.shop}>
          <div className={p.chrome} aria-hidden>
            <i />
            <i />
            <i />
            <span>{S.store}</span>
          </div>
          <div className={p.shopIn}>
            <div>
              <span className={p.shopNo}>
                Problem {i + 1} of {F.problems.length}
              </span>
              <h3>{F.problems[i].title}</h3>
              <p className={p.shopLine}>{S.lines[i]}</p>
            </div>
            <div className={p.art} aria-hidden>
              {ART[i]()}
            </div>
          </div>
        </div>
      )}
    </Carousel>
  );
}

function Tile({ cut }: { cut: string }) {
  return (
    <span className={p.pt}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={CUTOUT(cut)} alt="" width={256} height={256} loading="lazy" decoding="async" />
    </span>
  );
}

/* One picture per problem, in the film's order. */
const ART: (() => ReactNode)[] = [
  /* 1 · Too many results: one vague search, a wall of things, eighteen pages of it. */
  () => (
    <>
      <div className={p.artRow}>
        <span className={p.artQ}>{S.many.query}</span>
        <b>{S.many.count}</b>
      </div>
      <div className={p.g6}>
        {S.many.wall.map((cut) => (
          <Tile key={cut} cut={cut} />
        ))}
      </div>
      <div className={p.pages}>
        {S.many.pages.map((n, k) => (
          <i key={n} data-on={k === 0 ? "" : undefined}>
            {n}
          </i>
        ))}
      </div>
    </>
  ),
  /* 2 · Filters fail: three filters on, two results left, one of them a mug. */
  () => (
    <>
      <div className={p.chips}>
        {S.filters.on.map((f) => (
          <span key={f}>{f}</span>
        ))}
      </div>
      <div className={p.artRow} style={{ marginTop: "0.9em" }}>
        <b>{S.filters.count}</b>
      </div>
      <div className={p.g2}>
        {S.filters.left.map((it) => (
          <div key={it.cut}>
            <Tile cut={it.cut} />
            {"wrong" in it ? <span className={p.wrong}>{it.wrong}</span> : null}
            <p>{it.name}</p>
          </div>
        ))}
      </div>
    </>
  ),
  /* 3 · Choosing is exhausting: three of the same shirt, jargon for names, reviews that disagree. */
  () => (
    <>
      <div className={p.g3}>
        {S.alike.items.map((it) => (
          <div key={it.name}>
            <Tile cut={S.alike.cut} />
            <p>
              {it.name}
              <span>{it.meta}</span>
            </p>
            <em>{it.jargon}</em>
          </div>
        ))}
      </div>
      <div className={p.rv}>
        {S.alike.reviews.map((r) => (
          <span key={r.said}>
            <b>{r.stars}</b> {r.said}
          </span>
        ))}
      </div>
    </>
  ),
  /* 4 · The store doesn't speak your language: asked in Hinglish, answered about orders. */
  () => (
    <div className={p.chat}>
      <p className={p.me}>
        {S.language.said}
        <small>{S.language.gloss}</small>
      </p>
      <p className={p.who}>{S.language.who}</p>
      <p className={p.bot}>{S.language.reply}</p>
    </div>
  ),
  /* 5 · No one to ask: a question, three dots, nothing. */
  () => (
    <div className={p.chat}>
      <p className={p.me}>{S.nobody.said}</p>
      <span className={p.dots}>
        <i />
        <i />
        <i />
      </span>
      <p className={p.noReply}>{S.nobody.after}</p>
    </div>
  ),
];
