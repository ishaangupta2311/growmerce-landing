import type { CSSProperties, ReactNode } from "react";
import { CloseIcon } from "../../_components/icons";
import a from "./home.module.css";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The player a problem film runs in: a title bar with the rec dot and a
 * timecode, the screen (an ordinary browser on an ordinary store), the
 * shopper's words as subtitles (none while `sub` is empty; `gloss` is a small
 * second line, for a translation), a pointer, and a progress bar with one
 * segment per beat. The clock is the scene's (`useScene`); this only draws.
 */
export default function Player({
  className = "",
  title,
  tab = "Your store",
  moreTabs = 0,
  url,
  beats,
  beat,
  loop,
  live,
  sub,
  gloss,
  cursor,
  alt,
  children,
}: {
  className?: string;
  title: string;
  /** The browser tab's label. */
  tab?: string;
  /** How many more tabs are open beside it. */
  moreTabs?: number;
  url: string;
  beats: readonly number[];
  beat: number;
  loop: number;
  live: "on" | "off";
  sub: string;
  gloss?: string;
  /** Where the pointer rests on this beat, as percentages of the page. */
  cursor: readonly [number, number];
  alt: string;
  children: ReactNode;
}) {
  const at = Math.round(beats.slice(0, beat).reduce((s, ms) => s + ms, 0) / 1000);
  const total = Math.round(beats.reduce((s, ms) => s + ms, 0) / 1000);
  return (
    <div className={`${a.player} ${className}`} data-beat={beat}>
      <p className={a.playerBar} aria-hidden>
        <i className={a.rec} />
        <b>{title}</b>
        <span>
          00:{pad(at)}
          <em> / 00:{pad(total)}</em>
        </span>
      </p>
      <div className={a.screen} role="img" aria-label={alt}>
        <div className={a.tabs} aria-hidden>
          <span className={a.tab}>
            <i />
            {tab}
            <CloseIcon />
          </span>
          {Array.from({ length: moreTabs }, (_, k) => (
            <span key={k} className={a.tabMini} style={{ "--i": k } as CSSProperties} />
          ))}
        </div>
        <div className={a.url} aria-hidden>
          <span>{url}</span>
        </div>
        <div className={a.view} aria-hidden>
          {children}
          {sub ? (
            <div key={`${loop}-${beat}`} className={a.subWrap}>
              <p className={a.sub}>
                {sub}
                {gloss ? <small>{gloss}</small> : null}
              </p>
            </div>
          ) : null}
          <svg className={a.cursor} viewBox="0 0 24 24" style={{ left: `${cursor[0]}%`, top: `${cursor[1]}%` }}>
            <path d="M5 3l13.5 9.2-6 1.2 3.5 6.6-2.6 1.4-3.5-6.7L5 19.2z" fill="#1b1a19" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      <div className={a.playerSegs} aria-hidden>
        {beats.map((ms, k) => (
          <span key={k} data-s={k < beat ? "done" : k === beat ? "on" : "todo"}>
            {/* Re-keyed with the clock, so the bar and the beat always start together. */}
            <i key={`${loop}-${beat}-${live}`} style={{ animationDuration: `${ms}ms` }} />
          </span>
        ))}
      </div>
    </div>
  );
}
