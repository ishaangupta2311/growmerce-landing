"use client";

import type { WooSale } from "@/lib/growsearch/woo-sale";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useMediaQuery, useOnScreen, useReducedMotion } from "../_components/hooks";
import Link from "next/link";
import { ArrowIcon } from "../_components/icons";
import { REELS, REEL_COPY } from "./copy";
import ReelFrame from "./ReelFrame";
import { AskReel, OwnerReel, SearchReel, SetupReel } from "./reelScenes";
import r from "./reels.module.css";

const WIDE = "(min-width: 900px)";

type Pos = { reel: number; beat: number };

/**
 * Scene 03, the showreel. Four short vertical videos of the tools at work:
 * the Agent answering and acting, Growsearch reading imperfect searches, the
 * owner's instructions being followed, and the setup. The words about the reel
 * in the spotlight stand beside the row (under it on a phone), so inside a
 * frame there is only the demo and a one-line caption per cut.
 *
 * On a laptop they stand in a row on a sunlit stage and the page's own scroll
 * moves the spotlight along the row (the stage is sticky; nothing is
 * hijacked, the scrollbar is always the reader's). On a phone the row is
 * swiped sideways and the reel in the middle plays.
 *
 * Only the reel in the spotlight plays. Its cuts run on the progress bar's
 * own CSS animation, so pausing the bar pauses the film, and an off-screen
 * stage costs nothing.
 */
export default function Reels({ woo }: { woo: WooSale["state"] }) {
  const track = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const wide = useMediaQuery(WIDE);
  const onScreen = useOnScreen(track);
  const [pos, setPos] = useState<Pos>({ reel: 0, beat: 0 });
  const [held, setHeld] = useState(false);

  /* How far it is from one reel to the next: down the page on a laptop, along the row on a phone. */
  const step = useCallback(() => {
    if (wide) {
      const el = track.current;
      return el ? (el.offsetHeight - window.innerHeight) / (REELS.length - 1) : 1;
    }
    const kids = row.current?.children;
    return kids && kids.length > 1 ? (kids[1] as HTMLElement).offsetLeft - (kids[0] as HTMLElement).offsetLeft : 1;
  }, [wide]);

  /* The reel in the spotlight follows the scroll position: one read per frame, and a state write only when the reel changes.
     Only while the stage is on screen: a layout read on every scroll frame elsewhere on the page forces the browser to
     restyle whatever the rest of the page has just changed. */
  useEffect(() => {
    const el = track.current;
    const strip = row.current;
    if (!el || !strip || !onScreen) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const at = wide ? -el.getBoundingClientRect().top : strip.scrollLeft;
      const n = Math.max(0, Math.min(REELS.length - 1, Math.round(at / Math.max(1, step()))));
      setPos((p) => (p.reel === n ? p : { reel: n, beat: reduced ? REELS[n].poster : 0 }));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    onScroll();
    const source: HTMLElement | Window = wide ? window : strip;
    source.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      source.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [wide, step, reduced, onScreen]);

  const goTo = useCallback(
    (i: number) => {
      const el = track.current;
      const strip = row.current;
      if (!el || !strip) return;
      if (!wide) {
        strip.scrollTo({ left: i * step(), behavior: reduced ? "auto" : "smooth" });
        return;
      }
      const y = el.getBoundingClientRect().top + window.scrollY + i * step();
      window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
    },
    [wide, step, reduced],
  );

  /* A tap or an arrow key: the next cut, and after the last cut the next reel. */
  const next = useCallback(() => {
    const last = REELS[pos.reel].beats.length - 1;
    if (pos.beat < last) setPos({ reel: pos.reel, beat: pos.beat + 1 });
    else if (pos.reel < REELS.length - 1) goTo(pos.reel + 1);
    else setPos({ reel: pos.reel, beat: 0 });
  }, [pos, goTo]);
  const prev = useCallback(() => {
    if (pos.beat > 0) setPos({ reel: pos.reel, beat: pos.beat - 1 });
    else if (pos.reel > 0) goTo(pos.reel - 1);
  }, [pos, goTo]);
  /* The bar ran out by itself: loop this reel. The page never scrolls unless the reader asked. */
  const loop = useCallback(() => setPos((p) => ({ reel: p.reel, beat: (p.beat + 1) % REELS[p.reel].beats.length })), []);

  /* ← and → step through the cuts while the stage fills the screen. They are
     heard on the window, not the stage, because a frame leaving the spotlight
     goes inert and would drop the focus (and the keys) with it. Up, down,
     space and Page keys are left alone: the page scrolls as it always does. */
  useEffect(() => {
    if (!onScreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || e.defaultPrevented) return;
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, select, [contenteditable], [role='dialog'], [role='menu']")) return;
      /* Only while the row is mostly in view: the rest of the page keeps its arrow keys. */
      const box = row.current?.getBoundingClientRect();
      if (!box || box.top > window.innerHeight * 0.6 || box.bottom < window.innerHeight * 0.4) return;
      e.preventDefault();
      if (e.key === "ArrowRight") next();
      else prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onScreen, next, prev]);

  const still = reduced;
  return (
    <section id="sc-reels" ref={track} className={r.track} data-em-tone="bone" aria-labelledby="sc-reels-h">
      <div className={r.stage}>
        <div className={r.sunlight} aria-hidden />

        {/* What the scene is, said once and big; beside it, the four reels as tabs. */}
        <header className={r.intro}>
          <div>
            <p className={r.slate}>
              <i className={r.clap} aria-hidden />
              <b>03</b>
              <span>The showreel</span>
            </p>
            <h2 id="sc-reels-h" className={r.title}>
              See Growmerce <em>In Action</em>
            </h2>
          </div>
          <nav className={r.tabs} aria-label="Reels">
            <ol>
              {REELS.map((m, i) => (
                <li key={m.key}>
                  <button type="button" className={r.tab} aria-current={i === pos.reel ? "true" : undefined} onClick={() => goTo(i)}>
                    <span>0{i + 1}</span>
                    {m.rail}
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </header>

        {/* All four are in the page, in one place; the spotlight picks which one shows. */}
        <div className={r.tells}>
          {REELS.map((m, i) => {
            const t = REEL_COPY[m.key];
            const live = i === pos.reel;
            return (
              <div key={m.key} className={r.tell} data-on={live ? "" : undefined} aria-hidden={!live || undefined}>
                <h3 id={`reel-${m.key}-h`}>{t.title}</h3>
                {t.list ? (
                  <ul>
                    {t.lines.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                ) : (
                  t.lines.map((x) => <p key={x}>{x}</p>)
                )}
                <Link href={t.href} className={r.go}>
                  {t.cta}
                  <ArrowIcon />
                </Link>
              </div>
            );
          })}
        </div>

        <div ref={row} className={r.row} style={{ "--a": pos.reel } as CSSProperties}>
          {REELS.map((m, i) => {
            const live = i === pos.reel;
            const beat = live ? pos.beat : m.poster;
            const playing = live && onScreen && !held && !still;
            return (
              <ReelFrame key={m.key} meta={m} index={i} live={live} playing={playing} beat={beat} cover={!live} held={held} onHold={() => setHeld((h) => !h)} onNext={next} onPrev={prev} onEnd={loop} onPick={() => goTo(i)}>
                {m.key === "ask" ? <AskReel beat={beat} /> : null}
                {m.key === "search" ? <SearchReel beat={beat} live={live} still={still} /> : null}
                {m.key === "owner" ? <OwnerReel beat={beat} /> : null}
                {m.key === "setup" ? <SetupReel beat={beat} woo={woo} /> : null}
              </ReelFrame>
            );
          })}
        </div>
      </div>
    </section>
  );
}
