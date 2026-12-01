/* Small textures made on a canvas at start-up: the short-pile fabric and the
   soft shadow under the toy. */
import { CanvasTexture, NearestFilter, RepeatWrapping, SRGBColorSpace } from "three";

/* A tiny seeded random so the fabric looks the same on every load. */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Curly short fibres on mid grey, tileable. `contrast` 1 is for the bump
    map; a low value gives a nearly white map that only mottles the colour. */
function fibres(size: number, contrast: number, seed: number, bump = false) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const base = bump ? 128 : 255 - 16 * contrast;
  ctx.fillStyle = `rgb(${base},${base},${base})`;
  ctx.fillRect(0, 0, size, size);
  const rand = seeded(seed);
  ctx.lineCap = "round";
  const count = Math.round(size * size / 34);
  for (let i = 0; i < count; i++) {
    const x = rand() * size, y = rand() * size, a = rand() * Math.PI * 2, len = 5 + rand() * 10, bend = (rand() - 0.5) * 3.4;
    const light = rand() > 0.5;
    const tone = bump ? (light ? 255 : 0) : (light ? 255 : 255 - 70 * contrast);
    ctx.strokeStyle = `rgba(${tone},${tone},${tone},${0.1 + rand() * 0.22})`;
    ctx.lineWidth = 1.2 + rand() * 2.2;
    // Draw each fibre again across the edges it crosses, so the tile repeats cleanly.
    for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
      const sx = x + ox, sy = y + oy;
      if (sx < -12 || sx > size + 12 || sy < -12 || sy > size + 12) continue;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + Math.cos(a + bend) * len * 0.6, sy + Math.sin(a + bend) * len * 0.6, sx + Math.cos(a) * len, sy + Math.sin(a) * len);
      ctx.stroke();
    }
  }
  return canvas;
}

export function fabricTextures(anisotropy: number) {
  const bump = new CanvasTexture(fibres(256, 1, 7, true));
  const tint = new CanvasTexture(fibres(256, 1, 19));
  tint.colorSpace = SRGBColorSpace;
  for (const t of [bump, tint]) { t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = Math.min(4, anisotropy); }
  return { bump, tint };
}

/** The pile: short curled strands, each a random height (its brightness).
    The fur's shells are cut out of this, the lower shells keeping more of it
    than the tips, so up close it reads as curly fleece and not as specks. */
export function furTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, size, size);
  const rand = seeded(41);
  ctx.lineCap = "round";
  for (let i = 0; i < size * size / 11; i++) {
    const x = rand() * size, y = rand() * size, a = rand() * Math.PI * 2, len = 5 + rand() * 8, bend = (rand() - 0.5) * 4;
    const tone = Math.round(60 + rand() * 195);
    ctx.strokeStyle = `rgb(${tone},${tone},${tone})`;
    ctx.lineWidth = 1.6 + rand() * 1.4;
    for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
      const sx = x + ox, sy = y + oy;
      if (sx < -14 || sx > size + 14 || sy < -14 || sy > size + 14) continue;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + Math.cos(a + bend) * len * 0.6, sy + Math.sin(a + bend) * len * 0.6, sx + Math.cos(a) * len, sy + Math.sin(a) * len);
      ctx.stroke();
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  return texture;
}

/** On, off: laid along a thread, it makes the stitches. */
export function stitchTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 8; canvas.height = 1;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, 8, 1);
  ctx.fillStyle = "#fff"; ctx.fillRect(1, 0, 5, 1);
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = texture.minFilter = NearestFilter;
  texture.generateMipmaps = false;
  return texture;
}

/** A soft oval, dark in the middle, for the shadow on the ground. */
export function shadowTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,.72)");
  g.addColorStop(0.7, "rgba(255,255,255,.2)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new CanvasTexture(canvas);
}
