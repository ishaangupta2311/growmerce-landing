import type { CSSProperties, ReactNode } from "react";
import GrowmerceMark from "@/components/proto/GrowmerceMark";
import { IMG } from "../_components/assets";
import { CheckIcon } from "../_components/icons";
import { PLUSH, REELS, REEL_COPY, type ReelMeta } from "./copy";
import r from "./reels.module.css";

/**
 * One reel: a tall frame with the furniture of a short video. The segmented
 * progress bar on top (one segment per cut), the "account" row (who this reel
 * is about, its status and reel number), and two invisible tap
 * zones, left for back and right for on. The scene itself is the children, and
 * the caption on the foot says what the cut has just shown.
 *
 * `cover` is an idle frame: it rests on its poster cut, its contents are
 * inert, and one button over the whole frame brings it into the spotlight.
 */
export default function ReelFrame({
  meta,
  index,
  live,
  playing,
  beat,
  cover,
  held,
  onHold,
  onNext,
  onPrev,
  onEnd,
  onPick,
  children,
}: {
  meta: ReelMeta;
  index: number;
  live: boolean;
  playing: boolean;
  beat: number;
  cover: boolean;
  held: boolean;
  onHold: () => void;
  onNext: () => void;
  onPrev: () => void;
  onEnd: () => void;
  onPick: () => void;
  children: ReactNode;
}) {
  return (
    <article id={`reel-${meta.key}`} className={r.slot} data-skin={meta.skin} data-live={live ? "" : undefined} data-play={playing ? "" : undefined} aria-labelledby={`reel-${meta.key}-h`} style={{ "--i": index } as CSSProperties}>
      <div className={r.frame}>
        <div className={r.inner} inert={cover}>
          <div className={r.segs} aria-hidden>
            {meta.beats.map((ms, k) => (
              <span key={k} className={r.seg} data-s={k < beat ? "done" : k === beat ? "on" : "todo"}>
                <i style={{ animationDuration: `${ms}ms` }} onAnimationEnd={live && k === beat ? onEnd : undefined} />
              </span>
            ))}
          </div>

          <header className={r.head}>
            <span className={r.avatar} data-kind={meta.key === "ask" ? "agent" : meta.key}>
              {meta.key === "ask" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`${PLUSH}/p-front.webp`} alt="" width={900} height={900} loading="lazy" />
              ) : meta.key === "search" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={IMG.icons.search} alt="" width={384} height={384} loading="lazy" />
              ) : (
                <GrowmerceMark />
              )}
            </span>
            <span className={r.who}>
              <b>{meta.name}</b>
              {meta.status ? <span className={r.status}>{meta.status}</span> : null}
            </span>
            <span className={r.count}>
              0{index + 1}
              <span>/0{REELS.length}</span>
            </span>
            <button type="button" className={r.hold} onClick={onHold} aria-label={held ? "Play the reels" : "Pause the reels"} aria-pressed={held}>
              {held ? (
                <svg viewBox="0 0 16 16" aria-hidden>
                  <path d="M4.5 2.6v10.8L13.2 8z" fill="currentColor" />
                </svg>
              ) : (
                <svg viewBox="0 0 16 16" aria-hidden>
                  <path d="M4 2.5h2.8v11H4zM9.2 2.5H12v11H9.2z" fill="currentColor" />
                </svg>
              )}
            </button>
          </header>

          {children}

          <p key={beat} className={r.cap}>
            <i aria-hidden>
              <CheckIcon />
            </i>
            {REEL_COPY[meta.key].caps[beat]}
          </p>

          <button type="button" className={r.tapPrev} onClick={onPrev} aria-label="Back one cut" />
          <button type="button" className={r.tapNext} onClick={onNext} aria-label="Next cut" />
        </div>
        {cover ? (
          <button type="button" className={r.cover} onClick={onPick} aria-label={`Play reel ${index + 1}: ${meta.name}${meta.status ? `, ${meta.status}` : ""}`}>
            <span aria-hidden>
              <svg viewBox="0 0 16 16">
                <path d="M4.5 2.6v10.8L13.2 8z" fill="currentColor" />
              </svg>
            </span>
          </button>
        ) : null}
      </div>
    </article>
  );
}
