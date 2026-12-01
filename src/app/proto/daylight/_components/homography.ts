/**
 * The projective transform that maps a w×h element onto four corner points
 * (round2.md §0.6): the DOM phone screen lands on the photographed glass.
 */

export type Pt = [number, number];
export type Corners = [Pt, Pt, Pt, Pt]; // TL, TR, BR, BL

function solve(A: number[][], b: number[]): number[] {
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

/** `matrix3d(...)` that maps a w×h box (origin 0 0) onto `dst` in pixels. */
export function homography(w: number, h: number, dst: Corners): string {
  const src: Pt[] = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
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
  const n = (v: number) => (Number.isFinite(v) ? v.toFixed(6) : "0");
  return `matrix3d(${n(a)},${n(d)},0,${n(g)}, ${n(b2)},${n(e)},0,${n(h2)}, 0,0,1,0, ${n(c)},${n(f)},0,1)`;
}

/** Corner fractions × the rendered size. */
export function scaleCorners(fractions: Corners, width: number, height: number): Corners {
  return fractions.map(([x, y]) => [x * width, y * height]) as Corners;
}
