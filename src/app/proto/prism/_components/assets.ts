import "server-only";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

/**
 * Sol's rendered imagery lands in public/r2/prism/<ID>.<ext> with <ID>.json
 * sidecars for phone shots. Pages look the files up at render time, so an
 * asset is used the moment it exists and a CSS stand-in holds its place until
 * then. This is the one place the paths are written.
 */

export const ASSET_IDS = ["P-01", "P-02", "P-03a", "P-03b", "P-03c", "P-03d", "P-04", "P-05", "P-06", "P-07", "P-08", "P-09"] as const;
export type AssetId = (typeof ASSET_IDS)[number];

/** Screen corners as fractions of the image, TL, TR, BR, BL. */
export type Corners = [[number, number], [number, number], [number, number], [number, number]];

export type PrismArt = {
  src: Partial<Record<AssetId, string>>;
  corners: Partial<Record<AssetId, Corners>>;
};

const DIR = path.join(process.cwd(), "public", "r2", "prism");
const EXTS = ["webp", "png", "jpg", "jpeg"];

/* "P-03a" may arrive as P-03a, P-03-a or P-03_a. */
const variants = (id: AssetId) => {
  const m = id.match(/^(P-\d\d)([a-d])$/);
  return m ? [id, `${m[1]}-${m[2]}`, `${m[1]}_${m[2]}`] : [id];
};

function readCorners(file: string): Corners | undefined {
  try {
    const data = JSON.parse(readFileSync(file, "utf8")) as unknown;
    const pick = (v: unknown): Corners | undefined => {
      if (Array.isArray(v) && v.length === 4 && v.every((p) => Array.isArray(p) && p.length === 2)) return v as Corners;
      if (v && typeof v === "object") {
        const o = v as Record<string, unknown>;
        for (const key of ["corners", "screen", "screenCorners"]) if (o[key]) return pick(o[key]);
        if (o.tl && o.tr && o.br && o.bl) return [o.tl, o.tr, o.br, o.bl] as Corners;
      }
      return undefined;
    };
    return pick(data);
  } catch {
    return undefined;
  }
}

export function prismArt(): PrismArt {
  const src: PrismArt["src"] = {};
  const corners: PrismArt["corners"] = {};
  for (const id of ASSET_IDS) {
    outer: for (const name of variants(id)) {
      for (const ext of EXTS) {
        if (existsSync(path.join(DIR, `${name}.${ext}`))) {
          src[id] = `/r2/prism/${name}.${ext}`;
          const json = path.join(DIR, `${name}.json`);
          if (existsSync(json)) {
            const c = readCorners(json);
            if (c) corners[id] = c;
          }
          break outer;
        }
      }
    }
  }
  return { src, corners };
}
