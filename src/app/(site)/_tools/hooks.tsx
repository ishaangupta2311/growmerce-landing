"use client";

import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useReducedMotion } from "../_components/hooks";
import t from "./tools.module.css";

/**
 * How a film's scenes advance. "time" (the default): each scene plays its
 * script on a clock while it is on screen. "scroll": the visitor's scrolling
 * is the clock. The scene pins and each stretch of scroll plays its next beat,
 * backwards too. Wrap the film in <SceneMode.Provider value="scroll">.
 */
export const SceneMode = createContext<"time" | "scroll">("time");

/** Scroll, as a share of the screen's height, that plays one beat in scroll mode. */
const STEP = 0.36;

/**
 * One scene of a film: knows when it is in the middle of the screen, and
 * walks a scripted list of beats while it is.
 *
 * `durations[i]` is how long beat `i` holds before the next one. The script
 * plays once and then rests for good on its last beat (beat
 * `durations.length`), the finished frame. `settle` ms later, once whatever
 * that frame animates in has landed, the scene is `done`: that is the cue to
 * scroll on. Nothing loops back, so a scene never looks as if
 * something more is about to happen. The clock only runs while the scene is
 * in the middle band of the viewport. Once the scene has left the screen
 * entirely the script rewinds (and `loop` goes up by one), so coming back
 * plays it again from the start. With reduced motion there is no clock: the
 * scene opens on its finished frame.
 *
 * In scroll mode (see SceneMode) there is no clock either: the scene renders
 * `marks`, one marker per beat down its (taller) section, and the beat is
 * how many of them have passed the middle of the screen. An observer counts
 * them; nothing runs on scroll. `steps` is the visible count of beats, for the
 * scene's copy. Both are null in time mode.
 */
export function useScene<T extends HTMLElement = HTMLElement>(durations: readonly number[], settle = 0) {
  const ref = useRef<T>(null);
  const [live, setLive] = useState(false);
  const [seen, setSeen] = useState(false);
  const [beat, setBeat] = useState(0);
  const [loop, setLoop] = useState(0);
  const reduced = useReducedMotion();
  const last = durations.length;
  const scroll = useContext(SceneMode) === "scroll" && !reduced;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let played = false;
    const mid = new IntersectionObserver(
      ([e]) => {
        setLive(e.isIntersecting);
        if (e.isIntersecting) {
          setSeen(true);
          played = true;
        }
      },
      { rootMargin: "-28% 0px -28% 0px" },
    );
    mid.observe(el);
    if (scroll) {
      /* The beat is how many markers' tops are above the middle of the
         screen, read from all of them whenever any observer reports. Each
         marker runs from its point down to the end of the section, so while
         the scene is pinned a marker crossing the middle always changes
         whether it meets the top half of the screen, however far a single
         jump goes; the section's own observer covers jumps in and out. */
      const marks = Array.from(el.querySelectorAll<HTMLElement>("[data-mark]"));
      const recount = () => {
        const middle = window.innerHeight / 2;
        setBeat(marks.filter((m) => m.getBoundingClientRect().top < middle).length);
      };
      const count = new IntersectionObserver(recount, { rootMargin: "0px 0px -50% 0px" });
      const whole = new IntersectionObserver(recount);
      marks.forEach((m) => count.observe(m));
      whole.observe(el);
      return () => {
        mid.disconnect();
        count.disconnect();
        whole.disconnect();
      };
    }
    const any = new IntersectionObserver(([e]) => {
      if (e.isIntersecting || !played) return;
      played = false;
      setBeat(0);
      setLoop((l) => l + 1);
    });
    any.observe(el);
    return () => {
      mid.disconnect();
      any.disconnect();
    };
  }, [scroll]);

  useEffect(() => {
    if (scroll || !live || reduced || beat > last) return;
    /* One step past the last beat marks the frame settled; the scene still shows the last beat. */
    const t = setTimeout(() => setBeat(beat + 1), beat < last ? durations[beat] : settle);
    return () => clearTimeout(t);
  }, [scroll, beat, live, reduced, durations, last, settle]);

  const now = reduced ? last : Math.min(beat, last);
  const done = reduced || (scroll ? beat >= last : beat > last);
  const marks: ReactNode = scroll
    ? Array.from({ length: last }, (_, i) => <i key={i} data-mark className={t.mark} style={{ "--at": i + 0.5 } as CSSProperties} aria-hidden />)
    : null;
  const steps: ReactNode = scroll ? (
    <span className={t.steps} aria-hidden>
      {Array.from({ length: last }, (_, i) => (
        <i key={i} data-on={i < now ? "" : undefined} />
      ))}
    </span>
  ) : null;
  return {
    ref,
    beat: now,
    loop,
    done,
    marks,
    steps,
    /** Spread on the scene's <section>: starts its entrance, pauses its CSS loops off screen and shows the way on once the scene is done. */
    attrs: {
      "data-on": seen ? "" : undefined,
      "data-live": live ? "on" : "off",
      "data-done": done && seen ? "" : undefined,
      "data-scroll": scroll ? "" : undefined,
      style: scroll ? ({ "--beats": last, "--step": `${STEP * 100}svh` } as CSSProperties) : undefined,
    } as const,
  };
}
