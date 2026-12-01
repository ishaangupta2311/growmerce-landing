"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../_components/hooks";

/**
 * One scene of a film: knows when it is in the middle of the screen, and
 * walks a scripted list of beats while it is.
 *
 * `durations[i]` is how long beat `i` holds, in ms. After the last beat the
 * script starts again (and `loop` goes up by one). The clock only runs while
 * the scene is in the middle band of the viewport, and the script rewinds to
 * the first beat once the scene has left the screen entirely, so a scene
 * always opens from its start. With reduced motion there is no clock: the
 * scene rests on the `still` beat, a finished frame.
 */
export function useScene<T extends HTMLElement = HTMLElement>(durations: readonly number[], still = 0) {
  const ref = useRef<T>(null);
  const [live, setLive] = useState(false);
  const [seen, setSeen] = useState(false);
  const [beat, setBeat] = useState(0);
  const [loop, setLoop] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mid = new IntersectionObserver(
      ([e]) => {
        setLive(e.isIntersecting);
        if (e.isIntersecting) setSeen(true);
      },
      { rootMargin: "-28% 0px -28% 0px" },
    );
    const any = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) setBeat(0);
    });
    mid.observe(el);
    any.observe(el);
    return () => {
      mid.disconnect();
      any.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!live || reduced || durations.length < 2) return;
    const t = setTimeout(() => {
      if (beat + 1 >= durations.length) {
        setBeat(0);
        setLoop((l) => l + 1);
      } else setBeat(beat + 1);
    }, durations[beat]);
    return () => clearTimeout(t);
  }, [beat, live, reduced, durations]);

  return {
    ref,
    beat: reduced ? still : beat,
    loop,
    /** Spread on the scene's <section>: starts its entrance and pauses its CSS loops off screen. */
    attrs: { "data-on": seen ? "" : undefined, "data-live": live ? "on" : "off" } as const,
  };
}
