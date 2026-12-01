/* The plush mascot's shapes, built in code: no model file.
   Units: 1 = about a third of the toy's height. Origin is on the ground,
   under its middle. The toy faces +z, so the viewer's right is +x.

   Every soft part is a "puff": a cube grid pushed onto a superellipsoid (a
   box with fat round corners), then warped. A shape is a function from a point
   on the cube to a point in space, so seams and the face patch can be laid on
   the very same surface. */
import { BoxGeometry, BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, MathUtils, TubeGeometry, Vector3 } from "three";

export type ShapeFn = (c: Vector3, out: Vector3) => Vector3;

/** Unit superellipsoid point in the direction of `c`. Higher n = boxier. */
function superPoint(c: Vector3, n: number, out: Vector3) {
  out.copy(c).normalize();
  const r = Math.pow(Math.abs(out.x) ** n + Math.abs(out.y) ** n + Math.abs(out.z) ** n, -1 / n);
  return out.multiplyScalar(r);
}

/** The same, with its own roundness in plan (nh) and going up or down from
    the middle (up, down): crisp top edges over a soft round hem, say. */
function superPoint2(c: Vector3, nh: number, up: number, down: number, out: Vector3) {
  out.copy(c).normalize();
  const flat = Math.pow(Math.abs(out.x) ** nh + Math.abs(out.z) ** nh, 1 / nh);
  const nv = out.y > 0 ? up : down;
  return out.multiplyScalar(Math.pow(flat ** nv + Math.abs(out.y) ** nv, -1 / nv));
}

/* ---- body: a chunky rounded cube, a touch wider at the bottom ---- */
export const BODY = { hx: 0.97, hy: 0.8, hz: 0.84, cy: 1.17 };
export const bodyShape: ShapeFn = (c, out) => {
  superPoint(c, 4.4, out);
  const pillow = 1 - 0.035 * out.y;
  // The front and back panels belly out a little, like a stuffed cushion.
  const belly = 1 + 0.035 * (1 - out.x * out.x) * (1 - out.y * out.y);
  return out.set(out.x * BODY.hx * pillow, BODY.cy + out.y * BODY.hy, out.z * BODY.hz * pillow * belly);
};

/* ---- roof: a soft pillow of an awning, wider than the body ---- */
export const ROOF = { hx: 1.17, hz: 1.04, bottom: 1.5, top: 2.52, lip: 0.3, cz: 0.02, topX: 0.8, topZ: 0.75 };
const ROOF_H = ROOF.top - ROOF.bottom;
const WAIST = ROOF.bottom + ROOF.lip;
/* How long the front hem hangs below the roof's fattest line, as a share of
   the lip: short in the gaps where the notches sit, long on the three lobes. */
const HEM = { gap: 0.56, lobe: 1.14 };
/** The two notches: centre x, half width at the base, base height, height. */
export const NOTCH = { x: 0.41, half: 0.255, base: WAIST - ROOF.lip * HEM.gap * 0.6, height: 0.36 };

/** 1 in the middle of a lobe, 0 in the middle of a gap, and a smooth wave
    between: this is what makes the hem's scallops round arcs. */
function lobeProfile(x: number) {
  const ax = Math.abs(x);
  return ax < NOTCH.x ? 0.5 + 0.5 * Math.cos(Math.PI * ax / NOTCH.x) : 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, (ax - NOTCH.x) / NOTCH.x));
}
/** Height of the front hem's bottom edge at x. */
function hemEdge(x: number) {
  return WAIST - ROOF.lip * MathUtils.lerp(HEM.gap, HEM.lobe, lobeProfile(x));
}

/* The roof's fattest line sits low: below it a round lip (the awning's
   lobes), above it the slope up to the flat top panel. */
function roofBase(c: Vector3, out: Vector3) {
  superPoint2(c, 3.3, 3.5, 2.3, out);
  const k = Math.pow(Math.max(0, out.y), 1.1);
  return out.set(
    out.x * ROOF.hx * MathUtils.lerp(1, ROOF.topX, k),
    out.y < 0 ? WAIST + out.y * ROOF.lip : WAIST + out.y * (ROOF.top - WAIST),
    ROOF.cz + out.z * ROOF.hz * MathUtils.lerp(1, ROOF.topZ, k),
  );
}
export const roofShape: ShapeFn = (c, out) => {
  roofBase(c, out);
  const front = MathUtils.smoothstep(out.z, 0.25, 0.8);
  const lobe = lobeProfile(out.x);
  // Scallop the front hem: it hangs low on the three lobes and short in the gaps.
  if (out.y < WAIST) out.y = WAIST - (WAIST - out.y) * MathUtils.lerp(1, MathUtils.lerp(HEM.gap, HEM.lobe, lobe), front);
  // The stuffing sits low: the hem is fat all the way round, and the lobes puff forward.
  const low = 1 - MathUtils.smoothstep(out.y, WAIST - 0.05, WAIST + 0.32);
  out.x *= 1 + 0.035 * low;
  out.z = ROOF.cz + (out.z - ROOF.cz) * (1 + 0.03 * low) + 0.03 * lobe * front * low;
  return out;
};

/** The spot on the roof's front that sits at (x, y). */
function roofFront(x: number, y: number, out: Vector3) {
  const c = new Vector3();
  let u = x / ROOF.hx, v = -0.4;
  for (let step = 0; step < 24; step++) {
    roofShape(c.set(u, v, 1), out);
    u = MathUtils.clamp(u + (x - out.x) / ROOF.hx * 0.7, -1, 1);
    v = MathUtils.clamp(v + (y - out.y) / (ROOF_H / 2) * 0.7, -1, 1);
  }
  return roofShape(c.set(u, v, 1), out);
}
/** Half width of a notch at height t (0 base, 1 tip): gently hollow sides. */
const notchHalf = (t: number, half = NOTCH.half) => half * Math.pow(Math.max(0, 1 - t), 1.08);

/** One orange felt notch: a crisp triangle laid on the roof's front, lifted to
    sit on top of the pile. Its vertex colours carry a little shading along the
    sides and base, where the lobes of the hem stand over it. */
export function notchGeometry(side: 1 | -1, lift: number): BufferGeometry {
  const rows = 18, cols = 12, n = cols + 1;
  const positions: number[] = [], uvs: number[] = [], colors: number[] = [], index: number[] = [];
  const p = new Vector3();
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
    const t = j / rows * 0.99, across = i / cols * 2 - 1;
    const x = side * NOTCH.x + across * notchHalf(t), y = NOTCH.base + t * NOTCH.height;
    roofFront(x, y, p);
    positions.push(p.x, p.y, p.z);
    uvs.push(x * 5, y * 5);
    const shade = 1 - 0.2 * (1 - MathUtils.smoothstep(1 - Math.abs(across), 0, 0.5)) * (1 - 0.6 * t) - 0.14 * (1 - MathUtils.smoothstep(t, 0, 0.3));
    colors.push(shade, shade, shade);
    const k = j * n + i;
    if (i < cols && j < rows) index.push(k, k + 1, k + n, k + 1, k + n + 1, k + n);
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geo.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  const pos = geo.getAttribute("position"), normal = geo.getAttribute("normal");
  for (let i = 0; i < pos.count; i++) pos.setXYZ(i, pos.getX(i) + normal.getX(i) * lift, pos.getY(i) + normal.getY(i) * lift, pos.getZ(i) + normal.getZ(i) * lift);
  return geo;
}

/* ---- stitching: a thin thread whose UVs count the stitches along it, so a
        two-tone alpha map turns it into dashes ---- */
const STITCH = 0.052;
function thread(points: Vector3[], closed: boolean, radius: number): BufferGeometry {
  const curve = new CatmullRomCurve3(points, closed, "centripetal");
  const length = curve.getLength();
  const geo = new TubeGeometry(curve, Math.max(24, Math.round(length / 0.012)), radius, 5, closed);
  const uv = geo.getAttribute("uv"), stitches = Math.max(1, Math.round(length / STITCH));
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * stitches);
  return geo;
}
/** The stitch line along the awning's hem. It runs just above the hem's edge
    and climbs round each notch. */
export function hemStitch(lift: number): BufferGeometry {
  const points: Vector3[] = [];
  const margin = 0.055, half = NOTCH.half + margin, height = NOTCH.height + margin * 1.5;
  for (let x = -1.04; x <= 1.0401; x += 0.02) {
    const d = Math.abs(Math.abs(x) - NOTCH.x) / half;
    const round = d < 1 ? NOTCH.base + height * Math.pow(1 - d, 1.08) : 0;
    const p = roofFront(x, Math.max(hemEdge(x) + 0.15, round), new Vector3());
    p.z += lift;
    points.push(p);
  }
  return thread(points, false, 0.008);
}
/** The stitch line just inside one notch's edge. */
export function notchStitch(side: 1 | -1, lift: number): BufferGeometry {
  const points: Vector3[] = [];
  const inset = 0.05, steps = 9;
  const at = (across: number, t: number) => {
    const p = roofFront(side * NOTCH.x + across * Math.max(0, notchHalf(t) - inset * (1 + t)), NOTCH.base + inset + t * (NOTCH.height - inset), new Vector3());
    p.z += lift;
    return p;
  };
  for (let i = 0; i < steps; i++) points.push(at(-1, i / steps * 0.8));
  for (let i = steps; i > 0; i--) points.push(at(1, i / steps * 0.8));
  for (let i = 1; i < 4; i++) points.push(at(1 - i / 2, 0));
  return thread(points, true, 0.0075);
}

/* ---- feet: short loaves, flat underneath ---- */
export function footShape(side: 1 | -1): ShapeFn {
  return (c, out) => {
    superPoint(c, 2.7, out);
    const y = out.y > 0 ? out.y * 0.34 : out.y * 0.17;
    const flare = 1 - 0.1 * Math.max(0, out.y);
    return out.set(side * 0.45 + out.x * 0.345 * flare, 0.17 + y, 0.12 + out.z * 0.43 * flare);
  };
}

/* ---- arm: a stubby nub that swells into a mitten. Local space: the
        shoulder is at the origin and the arm runs along +x. ---- */
export const armShape: ShapeFn = (c, out) => {
  superPoint(c, 2.25, out);
  const along = (out.x + 1) / 2;
  const girth = MathUtils.lerp(0.72, 1.12, MathUtils.smoothstep(along, 0.1, 0.8));
  return out.set(0.2 + out.x * 0.29, out.y * 0.235 * girth, out.z * 0.235 * girth);
};
export const thumbShape: ShapeFn = (c, out) => {
  superPoint(c, 2, out);
  return out.set(0.16 + out.x * 0.09, 0.2 + out.y * 0.1, 0.07 + out.z * 0.09);
};

/* ---- headset ---- */
export const CUP = { x: 1.2, y: 1.16, z: -0.02 };
export const cupShape: ShapeFn = (c, out) => {
  superPoint(c, 2.9, out);
  // Fatter on the outside, like a cushion.
  const dome = 1 + 0.12 * Math.max(0, out.x) * (1 - out.y * out.y) * (1 - out.z * out.z);
  return out.set(CUP.x + out.x * 0.235 * dome, CUP.y + out.y * 0.39, CUP.z + out.z * 0.33);
};
export const micShape: ShapeFn = (c, out) => {
  superPoint(c, 2.6, out);
  return out.set(out.x * 0.125, out.y * 0.068, out.z * 0.068);
};

/** Turn a shape into a mesh. Normals are smoothed across the cube's edges.
    `shade` paints soft contact shading into vertex colours (1 = none). */
export function puff(shape: ShapeFn, segments: [number, number, number], uvScale = 1, shade?: (p: Vector3) => number): BufferGeometry {
  const geo = new BoxGeometry(2, 2, 2, ...segments);
  const pos = geo.getAttribute("position"), uv = geo.getAttribute("uv");
  const c = new Vector3(), p = new Vector3();
  const keys: string[] = [];
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    c.fromBufferAttribute(pos, i);
    keys.push(`${Math.round(c.x * 1e4)},${Math.round(c.y * 1e4)},${Math.round(c.z * 1e4)}`);
    shape(c, p);
    pos.setXYZ(i, p.x, p.y, p.z);
    colors.fill(shade ? shade(p) : 1, i * 3, i * 3 + 3);
    uv.setXY(i, uv.getX(i) * uvScale, uv.getY(i) * uvScale);
  }
  geo.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  // The box has separate vertices on each face; average the normals of the
  // ones that sit on the same spot so no crease shows along the cube's edges.
  const normal = geo.getAttribute("normal");
  const sums = new Map<string, [number, number, number]>();
  for (let i = 0; i < pos.count; i++) {
    const s = sums.get(keys[i]) ?? [0, 0, 0];
    s[0] += normal.getX(i); s[1] += normal.getY(i); s[2] += normal.getZ(i);
    sums.set(keys[i], s);
  }
  for (let i = 0; i < pos.count; i++) {
    const s = sums.get(keys[i])!;
    const l = Math.hypot(s[0], s[1], s[2]) || 1;
    normal.setXYZ(i, s[0] / l, s[1] / l, s[2] / l);
  }
  geo.computeBoundingSphere();
  return geo;
}

/** A patch of a shape's front (+z) face, lifted off it by `lift`. UVs run 0..1
    across the patch: this is where the face is drawn. */
export function frontPatch(shape: ShapeFn, halfU: number, halfV: number, segments: number, lift: number): BufferGeometry {
  const n = segments + 1;
  const positions = new Float32Array(n * n * 3), uvs = new Float32Array(n * n * 2);
  const index: number[] = [];
  const c = new Vector3(), p = new Vector3();
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const u = i / segments, v = j / segments, k = j * n + i;
    shape(c.set((u * 2 - 1) * halfU, (v * 2 - 1) * halfV, 1), p);
    positions.set([p.x, p.y, p.z], k * 3);
    uvs.set([u, v], k * 2);
    if (i < segments && j < segments) index.push(k, k + 1, k + n, k + 1, k + n + 1, k + n);
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  const pos = geo.getAttribute("position"), normal = geo.getAttribute("normal");
  for (let i = 0; i < pos.count; i++) pos.setXYZ(i, pos.getX(i) + normal.getX(i) * lift, pos.getY(i) + normal.getY(i) * lift, pos.getZ(i) + normal.getZ(i) * lift);
  return geo;
}

type Face = "x+" | "x-" | "y+" | "y-" | "z+" | "z-";
function onFace(face: Face, a: number, b: number, c: Vector3) {
  switch (face) {
    case "z+": return c.set(a, b, 1);
    case "z-": return c.set(-a, b, -1);
    case "x+": return c.set(1, b, -a);
    case "x-": return c.set(-1, b, a);
    case "y+": return c.set(a, 1, -b);
    default: return c.set(a, -1, b);
  }
}
/** A stitched seam: a line of thread running round a squircle on one face of a shape. */
export function seamLoop(shape: ShapeFn, face: Face, halfA: number, halfB: number, radius = 0.011, squareness = 7, lift = 0): BufferGeometry {
  const points: Vector3[] = [];
  const c = new Vector3();
  const out = onFace(face, 0, 0, new Vector3()).clone().multiplyScalar(lift);
  const e = 2 / squareness;
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2, cs = Math.cos(a), sn = Math.sin(a);
    onFace(face, halfA * Math.sign(cs) * Math.abs(cs) ** e, halfB * Math.sign(sn) * Math.abs(sn) ** e, c);
    points.push(shape(c, new Vector3()).add(out));
  }
  return thread(points, true, radius);
}
/** The headband: an arc from the ear-cup, over the roof with a gap, down the
    far side, where its end tucks in behind the roof. */
export function bandGeometry(radius = 0.1): BufferGeometry {
  const cx = 0.13, cy = 1.55, a = 1.18, b = 1.37, z = -0.04;
  const points: Vector3[] = [];
  for (let i = 0; i <= 26; i++) {
    const th = MathUtils.lerp(-0.1, Math.PI * 0.8, i / 26);
    points.push(new Vector3(cx + a * Math.cos(th), cy + b * Math.sin(th), z));
  }
  points.push(new Vector3(-0.88, 2.1, z), new Vector3(-0.72, 1.96, z));
  return new TubeGeometry(new CatmullRomCurve3(points), 96, radius, 14, false);
}
/** The mic boom from the cup round to the mouth, and where the mic sits. */
export function boomCurve() {
  return new CatmullRomCurve3([
    new Vector3(1.28, 0.95, 0.1), new Vector3(1.31, 0.82, 0.42), new Vector3(1.2, 0.75, 0.76),
    new Vector3(1.02, 0.73, 0.96), new Vector3(0.88, 0.74, 1.02),
  ]);
}
export function boomGeometry(): BufferGeometry {
  return new TubeGeometry(boomCurve(), 40, 0.034, 8, false);
}

/* Soft contact shading, painted in: under the awning, where the feet and arms
   meet the body. A real-time stand-in for the kit's ambient occlusion. */
export const bodyShade = (p: Vector3) => {
  const underRoof = 0.36 * MathUtils.smoothstep(p.y, ROOF.bottom - 0.42, ROOF.bottom + 0.02);
  const underBody = 0.24 * (1 - MathUtils.smoothstep(p.y, 0.36, 0.66));
  const byArm = 0.2 * (1 - MathUtils.smoothstep(Math.hypot(Math.abs(p.x) - 0.95, p.y - 0.72, p.z - 0.22), 0.12, 0.5));
  return 1 - Math.min(0.5, underRoof + underBody + byArm);
};
export const footShade = (p: Vector3) => 1 - 0.32 * MathUtils.smoothstep(p.y, 0.2, 0.46);
export const roofShade = (p: Vector3) => 1 - 0.3 * (1 - MathUtils.smoothstep(p.y, ROOF.bottom - 0.06, ROOF.bottom + 0.14));
export const armShade = (p: Vector3) => 1 - 0.28 * (1 - MathUtils.smoothstep(p.x, -0.08, 0.24)) - 0.1 * (1 - MathUtils.smoothstep(p.y, -0.2, 0.05));
