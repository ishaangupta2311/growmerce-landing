"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "../phone.module.css";

/**
 * A drawn phone (the stand-in for D-08 and, until the hand photograph lands,
 * for D-02). Hosts a 390×844 screen and scales it to the frame's own width,
 * so the screen renders at device size and stays crisp at any width.
 */
export default function PhoneFrame({ children, className = "", style, island = true }: { children: ReactNode; className?: string; style?: CSSProperties; island?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(306);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const width = el.offsetWidth;
      if (width > 0) setW(width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const scale = (w * 0.928) / 390;
  return (
    <div ref={ref} className={`${styles.frame} ${className}`} style={{ ...style, "--pw": `${w}px`, "--s": scale } as CSSProperties}>
      <div className={styles.frameScreen}>
        {island ? <div className={styles.island} style={{ transform: `scale(${scale})`, transformOrigin: "50% 0" }} /> : null}
        {children}
      </div>
    </div>
  );
}
