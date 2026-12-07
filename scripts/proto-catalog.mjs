/**
 * Turns the generated product photos into the demo catalogue's web images.
 *
 *   node scripts/proto-catalog.mjs <dir of <id>.png cut-outs>
 *
 * Writes public/proto/catalog/<id>.webp: transparent, 720px square, with the
 * product re-centred on a fixed footprint so a grid of them lines up whatever
 * margin the generator left.
 */
import { readdir, mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const src = process.argv[2];
if (!src) throw new Error("usage: node scripts/proto-catalog.mjs <source dir>");
const out = path.resolve("public/proto/catalog");
await mkdir(out, { recursive: true });

const SIZE = 720;
const FOOT = Math.round(SIZE * 0.8); // the product's longest side

for (const file of (await readdir(src)).filter((f) => f.endsWith(".png"))) {
  const id = path.basename(file, ".png");
  const trimmed = await sharp(path.join(src, file)).ensureAlpha().trim({ threshold: 8 }).toBuffer();
  const { width, height } = await sharp(trimmed).metadata();
  const scale = FOOT / Math.max(width, height);
  const w = Math.round(width * scale);
  const h = Math.round(height * scale);
  const product = await sharp(trimmed).resize(w, h).toBuffer();
  await sharp({ create: { width: SIZE, height: SIZE, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: product, left: Math.round((SIZE - w) / 2), top: Math.round((SIZE - h) / 2) }])
    .webp({ quality: 84, alphaQuality: 90 })
    .toFile(path.join(out, `${id}.webp`));
  console.log(id, `${w}x${h}`);
}
