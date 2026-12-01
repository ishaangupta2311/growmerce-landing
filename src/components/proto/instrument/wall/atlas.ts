import { CanvasTexture, SRGBColorSpace } from "three";
import { PRODUCTS, productImage, type Product } from "../../catalog";

export const ATLAS_SIZE = 4096;
export const TILE_W = 512;
export const TILE_H = 640;
export const TILE_GUTTER = 8;

/**
 * Every catalogue product ships a photo in public/proto/catalog, so the set is
 * static. It used to come from a route that listed public/ at runtime, which
 * finds nothing on a serverless host where public/ is served from the CDN and
 * is not in the function bundle. A photo that fails to load still leaves
 * plain card stock (see loadPhoto).
 */
export async function availableImages(): Promise<Set<string>> {
  return new Set(PRODUCTS.map((p) => p.id));
}

async function loadPhoto(id: string, signal: AbortSignal): Promise<ImageBitmap | null> {
  try {
    const response = await fetch(productImage(id), { signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]) });
    if (!response.ok) return null;
    return await createImageBitmap(await response.blob());
  } catch {
    // Missing, interrupted and malformed photos all leave the same cream stock.
    return null;
  }
}

function printName(ctx: CanvasRenderingContext2D, product: Product, x: number, y: number) {
  ctx.fillStyle = "#252722";
  ctx.font = '500 26px Inter, Arial, sans-serif';
  const words = product.name.split(" ");
  let line = "";
  let row = 0;
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > 432 && line) {
      ctx.fillText(line, x, y + row * 31, 432);
      row++;
      line = word;
    } else line = next;
  }
  ctx.fillText(line, x, y + row * 31, 432);
  ctx.fillStyle = "#65665F";
  ctx.font = '24px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(`$${product.price.toFixed(2)}`, x, y + 76);
}

export async function buildAtlas(anisotropy: number, signal: AbortSignal) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = ATLAS_SIZE;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("The product wall needs a 2D canvas context.");
  ctx.fillStyle = "#EDE9E1";
  ctx.fillRect(0, 0, ATLAS_SIZE, ATLAS_SIZE);
  // One decoded source per item, one GPU texture for the entire catalogue.
  await Promise.all(PRODUCTS.map(async (product, index) => {
    const x = (index % 8) * TILE_W;
    const y = Math.floor(index / 8) * TILE_H;
    // Every product ships a photo; a missing or broken one leaves plain stock.
    const photo = await loadPhoto(product.id, signal);
    if (signal.aborted) { photo?.close(); return; }
    if (photo) {
      const scale = Math.min(440 / photo.width, 466 / photo.height);
      const w = photo.width * scale;
      const h = photo.height * scale;
      ctx.drawImage(photo, x + (TILE_W - w) / 2, y + 18 + (466 - h) / 2, w, h);
      photo.close();
    }
    printName(ctx, product, x + 34, y + 516);
  }));
  if (signal.aborted) return null;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = Math.min(8, anisotropy);
  texture.name = "Product wall: 43 printed cards, one atlas";
  return texture;
}
