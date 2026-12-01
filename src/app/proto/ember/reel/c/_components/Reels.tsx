"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import { scrollPageTo } from "@/components/proto/scroll";
import { useOnScreen, useReducedMotion } from "../../../_components/hooks";
import { REELS } from "./copy";
import Frame from "./Frame";
import { AgentScene, CompanyScene, SearchScene, StudioScene } from "./scenes";
import c from "../c.module.css";

const WIDE = "(min-width: 900px)";

/** True on the desktop layout (a row of frames on a stage); false when the reels stack full-screen. */
function useWide() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(WIDE);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(WIDE).matches,
    () => false,
  );
}

type Pos = { reel: number; beat: number };

/**
 * Home C, "Reels". Four short vertical videos: the company, the Agent,
 * Growsearch, the studio. On a laptop they stand in a row on a sunlit stage
 * and the page's own scroll moves the spotlight along the row (the stage is
 * sticky; nothing is hijacked, the scrollbar is always the reader's). On a
 * phone each reel is a full screen and you swipe down through them.
 *
 * Only the reel in the spotlight plays. Its cuts run on the progress bar's
 * own CSS animation, so pausing the bar pauses the film, and an off-screen
 * stage costs nothing.
 */
export default function Reels() {
  const track = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const wide = useWide();
  const onScreen = useOnScreen(track);
  const [pos, setPos] = useState<Pos>({ reel: 0, beat: 0 });
  const [held, setHeld] = useState(false);

  /* How far the page scrolls from one reel to the next. */
  const step = useCallback(() => {
    const el = track.current;
    if (!el) return 1;
    return wide
      ? (el.offsetHeight - window.innerHeight) / (REELS.length - 1)
      : el.offsetHeight / REELS.length;
  }, [wide]);

  /* The reel in the spotlight follows the scroll position: one rect read per frame, and a state write only when the reel changes. */
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const el = track.current;
      if (!el) return;
      const n = Math.max(
        0,
        Math.min(
          REELS.length - 1,
          Math.round(-el.getBoundingClientRect().top / step()),
        ),
      );
      setPos((p) =>
        p.reel === n ? p : { reel: n, beat: reduced ? REELS[n].poster : 0 },
      );
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [step, reduced]);

  const goTo = useCallback(
    (i: number) => {
      const el = track.current;
      if (!el) return;
      const y = el.getBoundingClientRect().top + window.scrollY + i * step();
      if (document.documentElement.classList.contains("lenis")) scrollPageTo(y);
      else window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
    },
    [step, reduced],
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
  const loop = useCallback(
    () =>
      setPos((p) => ({
        reel: p.reel,
        beat: (p.beat + 1) % REELS[p.reel].beats.length,
      })),
    [],
  );

  /* ← and → step through the cuts while the reels are on screen. They are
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
      e.preventDefault();
      if (e.key === "ArrowRight") next();
      else prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onScreen, next, prev]);

  const still = reduced;
  return (
    <div ref={track} className={c.track}>
      <div className={c.stage}>
        {/* The nav reads this strip on the desktop stage; on a phone it is gone and each full-screen reel sets the tone itself. */}
        <i className={c.tone} data-em-tone="bone" aria-hidden />
        <div className={c.sunlight} aria-hidden />

        <p className={c.slate}>
          <i
            className={c.rec}
            data-on={!held && !still ? "" : undefined}
            aria-hidden
          />
          <b>Growmerce</b>
          <span>
            Reel 0{pos.reel + 1} · {REELS[pos.reel].slate}
          </span>
        </p>

        <div className={c.row} style={{ "--a": pos.reel } as CSSProperties}>
          {REELS.map((meta, i) => {
            const live = i === pos.reel;
            const beat = live ? pos.beat : meta.poster;
            const playing = live && onScreen && !held && !still;
            return (
              <Frame
                key={meta.key}
                meta={meta}
                index={i}
                live={live}
                playing={playing}
                beat={beat}
                cover={wide && !live}
                held={held}
                onHold={() => setHeld((h) => !h)}
                onNext={next}
                onPrev={prev}
                onEnd={loop}
                onPick={() => goTo(i)}
              >
                {meta.key === "company" ? (
                  <CompanyScene beat={beat} live={live || !wide} />
                ) : null}
                {meta.key === "agent" ? <AgentScene beat={beat} /> : null}
                {meta.key === "search" ? (
                  <SearchScene beat={beat} live={live} still={still} />
                ) : null}
                {meta.key === "studio" ? <StudioScene beat={beat} /> : null}
              </Frame>
            );
          })}
        </div>

        <nav className={c.rail} aria-label="Reels">
          <ol>
            {REELS.map((meta, i) => (
              <li key={meta.key}>
                <button
                  type="button"
                  className={c.railItem}
                  aria-current={i === pos.reel ? "true" : undefined}
                  onClick={() => goTo(i)}
                >
                  <span>0{i + 1}</span>
                  {meta.rail}
                </button>
              </li>
            ))}
          </ol>
          <p className={c.hint} aria-hidden>
            Scroll, or press ← →
          </p>
        </nav>
      </div>
    </div>
  );
}
