import type { CSSProperties, ReactNode } from "react";
import c from "../v5.module.css";

/** One line of a giant headline; it rises out of its own baseline when the poster is seen. */
export function Line({ children, i = 0, className = "" }: { children: ReactNode; i?: number; className?: string }) {
  return (
    <span className={`${c.ln} ${className}`} style={{ "--i": i } as CSSProperties}>
      <span className={c.lnIn}>{children}</span>
    </span>
  );
}

function burstPath(points: number, inner: number) {
  const out: string[] = [];
  for (let k = 0; k < points * 2; k++) {
    const r = k % 2 ? 50 * inner : 50;
    const a = (Math.PI * k) / points - Math.PI / 2;
    out.push(`${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`);
  }
  return out.join(" ");
}

/** A starburst sticker, the kind slapped on a shop poster. */
export function Burst({ children, className = "", rot = -10, points = 18, inner = 0.86, delay = 0 }: { children: ReactNode; className?: string; rot?: number; points?: number; inner?: number; delay?: number }) {
  return (
    <div className={`${c.burst} ${c.slap} ${className}`} style={{ "--rot": `${rot}deg`, "--d": `${delay}ms` } as CSSProperties}>
      <svg viewBox="-50 -50 100 100" aria-hidden>
        <polygon points={burstPath(points, inner)} />
      </svg>
      <span>{children}</span>
    </div>
  );
}

/** The numbered strip at the top of each poster. */
export function Plate({ no, title, right }: { no: string; title: ReactNode; right?: ReactNode }) {
  return (
    <div className={c.plate}>
      <div className={c.plateIn}>
        <span>
          <b>{no}</b> / 05
        </span>
        <span className={c.plateTitle}>{title}</span>
        {right ? <span className={c.plateRight}>{right}</span> : null}
      </div>
    </div>
  );
}
