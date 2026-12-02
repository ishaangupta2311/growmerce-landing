import type { ReactNode } from "react";
import { CloseIcon } from "../../_components/icons";
import a from "./home.module.css";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The player a problem film runs in: a title bar with the rec dot and a
 * timecode, the screen (an ordinary browser on an ordinary store), the
 * shopper's words as subtitles (none while `sub` is empty), a pointer, and a progress bar with one
 * segment per beat. The clock is the scene's (`useScene`); this only draws.
 *
 * `end` is the last beat, where the tab closes.
 */
export default function Player({ className, title, url, beats, beat, loop, live, sub, alt, children }: { className: string; title: string; url: string; beats: readonly number[]; beat: number; loop: number; live: "on" | "off"; sub: string; alt: string; children: ReactNode }) {
  const end = beat === beats.length - 1;
  const at = Math.round(beats.slice(0, beat).reduce((s, ms) => s + ms, 0) / 1000);
  return (
    <div className={`${a.player} ${className}`} data-beat={beat} data-end={end ? "" : undefined}>
      <p className={a.playerBar} aria-hidden>
        <i className={a.rec} />
        <b>{title}</b>
        <span>
          00:{pad(at)} / 00:{pad(Math.round(beats.reduce((s, ms) => s + ms, 0) / 1000))}
        </span>
      </p>
      <div className={a.screen} role="img" aria-label={alt}>
        <div className={a.tabs} aria-hidden>
          <span className={a.tab}>
            <i />
            Your store
            <CloseIcon />
          </span>
        </div>
        <div className={a.url} aria-hidden>
          <span>{end ? "" : url}</span>
        </div>
        <div className={a.view} aria-hidden>
          {children}
          {end ? (
            <div className={a.gone}>
              <b>Tab closed</b>
              <span>
                <CartIcon />
                Cart is empty
              </span>
            </div>
          ) : null}
          {sub ? (
            <p key={`${loop}-${beat}`} className={a.sub}>
              {sub}
            </p>
          ) : null}
          <svg className={a.cursor} viewBox="0 0 24 24">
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

function CartIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <path d="M2.5 3.5h2.2l1.9 9h8.2l1.7-6.4H6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="7.6" cy="16" r="1.2" fill="currentColor" />
      <circle cx="14" cy="16" r="1.2" fill="currentColor" />
    </svg>
  );
}
