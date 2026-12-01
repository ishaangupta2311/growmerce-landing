"use client";

import { forwardRef, useImperativeHandle, useRef, type CSSProperties } from "react";
import styles from "../silk.module.css";

/**
 * The silk: the one import point for scene A. Until Astra's cloth lands in
 * src/components/proto/r2/daylight/ (READY.md), this is the mock's aurora:
 * blurred colour fields drifting slowly, dying into white at every edge, with
 * a pulse on every keystroke so the page already reacts to words.
 *
 * Handle: `poke(u, v, amp)` on a keystroke or pointer, `flush()` when results
 * land. The 3D component answers the same calls.
 */
export type SilkHandle = {
  poke: (u: number, v: number, amp?: number) => void;
  flush: () => void;
};

type Props = {
  className?: string;
  style?: CSSProperties;
  /** 0–1, how much colour: 1 for the hero, 0.6 behind a card. */
  intensity?: number;
  /** Scroll progress of the hero, 0–1, written by the page. */
  scrollProgress?: { current: number };
};

const Silk = forwardRef<SilkHandle, Props>(function Silk({ className = "", style, intensity = 1 }, ref) {
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useImperativeHandle(ref, () => ({
    poke: (u, v, amp = 0.06) => {
      const el = root.current;
      if (!el) return;
      el.style.setProperty("--px", `${(u * 100).toFixed(1)}%`);
      el.style.setProperty("--py", `${(v * 100).toFixed(1)}%`);
      el.style.setProperty("--amp", String(Math.min(1, amp * 8)));
      el.classList.remove(styles.pulse);
      void el.offsetWidth;
      el.classList.add(styles.pulse);
    },
    flush: () => {
      const el = root.current;
      if (!el) return;
      el.classList.add(styles.flush);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => el.classList.remove(styles.flush), 700);
    },
  }));

  return (
    <div ref={root} className={`${styles.silk} ${className}`} style={{ ...style, "--k": intensity } as CSSProperties} aria-hidden>
      <div className={`${styles.blob} ${styles.b1}`} />
      <div className={`${styles.blob} ${styles.b2}`} />
      <div className={`${styles.blob} ${styles.b3}`} />
      <div className={`${styles.blob} ${styles.b4}`} />
      <div className={`${styles.blob} ${styles.b5}`} />
      <div className={styles.poke} />
      <svg className={styles.grain}>
        <filter id="dl-grain">
          <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .6 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#dl-grain)" />
      </svg>
    </div>
  );
});

export default Silk;
