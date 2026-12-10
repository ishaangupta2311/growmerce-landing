"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../_components/hooks";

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
 */
export function useScene<T extends HTMLElement = HTMLElement>(durations: readonly number[], settle = 0) {
  const ref = useRef<T>(null);
  const [live, setLive] = useState(false);
  const [seen, setSeen] = useState(false);
  const [beat, setBeat] = useState(0);
  const [loop, setLoop] = useState(0);
  const reduced = useReducedMotion();
  const last = durations.length;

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
    const any = new IntersectionObserver(([e]) => {
      if (e.isIntersecting || !played) return;
      played = false;
      setBeat(0);
      setLoop((l) => l + 1);
    });
    mid.observe(el);
    any.observe(el);
    return () => {
      mid.disconnect();
      any.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!live || reduced || beat > last) return;
    /* One step past the last beat marks the frame settled; the scene still shows the last beat. */
    const t = setTimeout(() => setBeat(beat + 1), beat < last ? durations[beat] : settle);
    return () => clearTimeout(t);
  }, [beat, live, reduced, durations, last, settle]);

  const now = reduced ? last : Math.min(beat, last);
  const done = reduced || beat > last;
  return {
    ref,
    beat: now,
    loop,
    done,
    /** Spread on the scene's <section>: starts its entrance, pauses its CSS loops off screen and shows the way on once the scene is done. */
    attrs: { "data-on": seen ? "" : undefined, "data-live": live ? "on" : "off", "data-done": done && seen ? "" : undefined } as const,
  };
}
