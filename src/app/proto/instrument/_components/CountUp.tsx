"use client";

import { useEffect, useRef, useState } from "react";

const expo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

/**
 * A number that counts to `value` over 900ms the first time it is on screen,
 * and from its previous value (not zero) whenever `value` changes after.
 */
export default function CountUp({
  value,
  format = (n) => Math.round(n).toLocaleString("en-US"),
  className,
  duration = 900,
}: {
  value: number;
  format?: (n: number) => string;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const run = () => {
      const start = performance.now();
      const a = from.current;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const tick = (now: number) => {
        const t = reduce ? 1 : Math.min(1, (now - start) / duration);
        const v = a + (value - a) * expo(t);
        setShown(v);
        if (t < 1) raf = requestAnimationFrame(tick);
        else from.current = value;
      };
      raf = requestAnimationFrame(tick);
    };
    if (started.current) {
      run();
      return () => cancelAnimationFrame(raf);
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          started.current = true;
          io.disconnect();
          run();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, duration]);

  return (
    <span ref={ref} className={className}>
      {format(shown)}
    </span>
  );
}
