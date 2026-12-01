"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ASSETS } from "./assets";
import s from "./gs.module.css";

/** A CSS phone showing a 390-wide screen UI, scaled to fit. */
export default function PhoneFrame({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`${s.phone} ${className}`}>
      <div className={s.screen}>
        <div className={s.screenUi}>{children}</div>
      </div>
    </div>
  );
}

type Pt = [number, number];

function solve(A: number[][], b: number[]) {
  const n = b.length;
  const M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const k = M[r][c] / M[c][c];
      for (let j = c; j <= n; j++) M[r][j] -= k * M[c][j];
    }
  }
  return M.map((r, i) => r[n] / r[i]);
}

/** matrix3d() mapping a w×h element onto four corner points (px), TL TR BR BL. round2.md §0.6. */
export function homography(w: number, h: number, [tl, tr, br, bl]: [Pt, Pt, Pt, Pt]) {
  const src: Pt[] = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
  const dst = [tl, tr, br, bl];
  const A: number[][] = [];
  const b: number[] = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i];
    const [X, Y] = dst[i];
    A.push([x, y, 1, 0, 0, 0, -X * x, -X * y]);
    b.push(X);
    A.push([0, 0, 0, x, y, 1, -Y * x, -Y * y]);
    b.push(Y);
  }
  const [a, b2, c, d, e, f, g, h2] = solve(A, b);
  return `matrix3d(${a},${d},0,${g}, ${b2},${e},0,${h2}, 0,0,1,0, ${c},${f},0,1)`;
}

/**
 * Sol's hand + iPhone (L-06) with a DOM screen composited onto the measured
 * corners. The photograph fills its column up to `width` (4:5); the screen
 * is laid out at `ui` px and projected onto the corners at whatever size the
 * photo is actually rendered, re-measured on every resize, so the UI stays
 * on the glass at any viewport. Falls back to the CSS phone without the render.
 */
export function HandPhone({ width = 600, ui = { w: 250, h: 520 }, className = "", children }: { width?: number; ui?: { w: number; h: number }; className?: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [rendered, setRendered] = useState(width);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setRendered(el.getBoundingClientRect().width || width);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  if (!ASSETS.phone) return <PhoneFrame className={className}>{children}</PhoneFrame>;
  const H = (rendered * 1402) / 1122;
  const pts = ASSETS.phone.corners.map(([x, y]) => [x * rendered, y * H] as Pt) as [Pt, Pt, Pt, Pt];
  const screen: CSSProperties = {
    position: "absolute",
    left: 0,
    top: 0,
    width: ui.w,
    height: ui.h,
    transformOrigin: "0 0",
    transform: homography(ui.w, ui.h, pts),
    clipPath: "inset(0 round 22px)",
    overflow: "hidden",
    background: "#e4eafe",
  };
  return (
    <div ref={box} className={`${s.handBox} ${className}`} style={{ maxWidth: width }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={ASSETS.phone.src} alt="" draggable={false} />
      <div style={screen}>
        {children}
        <div className="pointer-events-none absolute inset-0" style={{ boxShadow: "inset 0 0 0 1px rgba(0,0,0,.22), inset 0 3px 10px rgba(0,0,0,.14)" }} aria-hidden />
      </div>
    </div>
  );
}
