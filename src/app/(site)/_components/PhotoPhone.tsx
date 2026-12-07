"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { Corners } from "./assets";

/**
 * A photographed phone with the real UI composited onto its screen
 * (round2.md §0.6). The UI is a normal DOM element, 390 CSS px wide and as
 * tall as the screen's measured aspect, placed at the image's top-left and
 * mapped onto the four measured corners with a projective transform. Clipped
 * by the screen's own rounded rectangle and recomputed on resize.
 */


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

/** matrix3d() that maps a w×h element onto four corner points tl, tr, br, bl (px). */
function homography(w: number, h: number, [tl, tr, br, bl]: number[][]) {
  const src = [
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

const dist = (p: number[], q: number[]) => Math.hypot(p[0] - q[0], p[1] - q[1]);

export default function PhotoPhone({
  src,
  width,
  height,
  corners,
  screen = "#ffe9d6",
  radius = 44,
  alt = "",
  className = "",
  style,
  eager = false,
  screenWidth = 390,
  children,
}: {
  src: string;
  width: number;
  height: number;
  corners: Corners;
  screen?: string;
  radius?: number;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
  eager?: boolean;
  /** The UI's logical width in CSS px; 390 for an iPhone-class screen, smaller to make the UI read larger on a small photo. */
  screenWidth?: number;
  children: ReactNode;
}) {
  const SCREEN_W = screenWidth;
  const wrap = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<{ m: string; h: number } | null>(null);

  // The screen's logical height keeps the UI's pixels square on the photo.
  const [tl, tr, br, bl] = corners;
  const px = (p: number[]) => [p[0] * width, p[1] * height];
  const wPx = (dist(px(tl), px(tr)) + dist(px(bl), px(br))) / 2;
  const hPx = (dist(px(tl), px(bl)) + dist(px(tr), px(br))) / 2;
  const screenH = Math.round((SCREEN_W * hPx) / wPx);

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const compute = () => {
      const W = el.clientWidth;
      const H = el.clientHeight;
      if (!W || !H) return;
      const pts = corners.map(([x, y]) => [x * W, y * H]);
      setFit({ m: homography(SCREEN_W, screenH, pts), h: screenH });
    };
    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(el);
    return () => ro.disconnect();
  }, [corners, screenH, SCREEN_W]);

  return (
    <div ref={wrap} className={className} style={{ position: "relative", aspectRatio: `${width} / ${height}`, ...style }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} width={width} height={height} loading={eager ? "eager" : "lazy"} decoding="async" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
      <div
        aria-hidden={!children}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: SCREEN_W,
          height: screenH,
          transformOrigin: "0 0",
          transform: fit?.m ?? "scale(0)",
          clipPath: `inset(0 round ${radius}px)`,
          overflow: "hidden",
          background: screen,
          boxShadow: "inset 0 0 0 1px rgba(0,0,0,.08)",
          color: "#141010",
        }}
      >
        {children}
      </div>
    </div>
  );
}
