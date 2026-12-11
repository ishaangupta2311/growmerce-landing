import type { CSSProperties, ReactNode } from "react";
import GrowmerceMark from "@/components/proto/GrowmerceMark";
import { IMG } from "@/app/(site)/_components/assets";
import { PLUSH, REELS, type ReelMeta } from "./copy";
import c from "../c.module.css";

/**
 * One reel: a tall frame with the furniture of a short video. The segmented
 * progress bar on top (one segment per cut), the "account" row (who this reel
 * is about, its status, the rec dot and scene number), and two invisible tap
 * zones, left for back and right for on. The scene itself is the children.
 *
 * `cover` is the desktop row's idle state: the frame rests on its poster cut,
 * its contents are inert, and one button over the whole frame brings it into
 * the spotlight.
 */
export default function Frame({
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
    <article
      id={`reel-${meta.key}`}
      className={c.slot}
      data-skin={meta.skin}
      data-live={live ? "" : undefined}
      data-play={playing ? "" : undefined}
      data-em-tone={meta.skin === "orange" ? "poster" : "bone"}
      aria-labelledby={`reel-${meta.key}-h`}
      style={{ "--i": index } as CSSProperties}
    >
      <div className={c.frame}>
        <div className={c.inner} inert={cover}>
          <div className={c.segs} aria-hidden>
            {meta.beats.map((ms, k) => (
              <span
                key={k}
                className={c.seg}
                data-s={k < beat ? "done" : k === beat ? "on" : "todo"}
              >
                <i
                  style={{ animationDuration: `${ms}ms` }}
                  onAnimationEnd={live && k === beat ? onEnd : undefined}
                />
              </span>
            ))}
          </div>

          <header className={c.head}>
            <span className={c.avatar} data-kind={meta.key}>
              {meta.key === "agent" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`${PLUSH}/p-front.webp`}
                  alt=""
                  width={900}
                  height={900}
                />
              ) : meta.key === "search" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={IMG.icons.search} alt="" width={384} height={384} />
              ) : (
                <GrowmerceMark />
              )}
            </span>
            <span className={c.who}>
              <b>{meta.name}</b>
              <span
                className={c.status}
                data-live={meta.status === "Live" ? "" : undefined}
              >
                {meta.status}
              </span>
            </span>
            <span className={c.count}>
              <i
                className={c.rec}
                data-on={playing ? "" : undefined}
                aria-hidden
              />
              0{index + 1}
              <span>/0{REELS.length}</span>
            </span>
            <button
              type="button"
              className={c.hold}
              onClick={onHold}
              aria-label={held ? "Play the reels" : "Pause the reels"}
              aria-pressed={held}
            >
              {held ? (
                <svg viewBox="0 0 16 16" aria-hidden>
                  <path d="M4.5 2.6v10.8L13.2 8z" fill="currentColor" />
                </svg>
              ) : (
                <svg viewBox="0 0 16 16" aria-hidden>
                  <path
                    d="M4 2.5h2.8v11H4zM9.2 2.5H12v11H9.2z"
                    fill="currentColor"
                  />
                </svg>
              )}
            </button>
          </header>

          {children}

          <button
            type="button"
            className={c.tapPrev}
            onClick={onPrev}
            aria-label="Back one cut"
          />
          <button
            type="button"
            className={c.tapNext}
            onClick={onNext}
            aria-label="Next cut"
          />
        </div>
        {cover ? (
          <button
            type="button"
            className={c.cover}
            onClick={onPick}
            aria-label={`Play reel ${index + 1}: ${meta.name}`}
          >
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
