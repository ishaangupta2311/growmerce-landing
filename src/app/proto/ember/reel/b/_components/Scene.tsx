"use client";

import type { ReactNode } from "react";
import { useLive } from "./Board";
import { SCENES } from "./copy";
import b from "../b.module.css";

/**
 * One frame pinned to the board: the slate line above it (clapper, pencil
 * scene number, title, rec light), the frame itself with its tape and crop
 * marks, and the caption a storyboard writes underneath.
 */
export default function Scene({ index, children, caption, last = false }: { index: number; children: ReactNode; caption?: ReactNode; last?: boolean }) {
  const live = useLive(index);
  const sc = SCENES[index];
  return (
    <section id={`sc-${sc.key}`} className={`${b.scene} ${b[`scene_${sc.key}`]}`} data-scene data-live={live ? "" : undefined} data-em-tone="bone">
      <div className={b.shot}>
        <header className={b.slate}>
          <span className={b.clap} aria-hidden />
          <span className={b.num} aria-hidden>
            0{index + 1}
          </span>
          <p className={b.slateTxt}>
            <b>{sc.name}</b>
            <span>{sc.note}</span>
          </p>
          <p className={b.recLine} aria-hidden>
            <i className={b.rec} />
            <span className={b.recOn}>Rec</span>
            <span className={b.recOff}>Standby</span>
          </p>
        </header>
        <div className={b.frameWrap}>
          <i className={b.marks} aria-hidden />
          <i className={`${b.tape} ${b.tapeA}`} aria-hidden />
          <i className={`${b.tape} ${b.tapeB}`} aria-hidden />
          <div className={b.frame}>
            <div className={b.stage}>{children}</div>
          </div>
        </div>
        {caption ? <div className={b.caption}>{caption}</div> : null}
      </div>
      {last ? null : (
        <p className={b.cut} aria-hidden>
          Cut to
        </p>
      )}
    </section>
  );
}
