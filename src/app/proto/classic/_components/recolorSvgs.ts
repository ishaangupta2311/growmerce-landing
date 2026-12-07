"use client";

/**
 * The live site's logo, icons and drawn illustrations are SVG files shown
 * through <img>, with the brand colours written into them, so swapping tokens
 * cannot reach them. This fetches each one once, swaps the brand colours for
 * the active palette's, and points the <img> at the result.
 */

/* The live value of every token a palette may change. */
const ORIGINAL: Record<string, string> = {
  "--color-brand": "#ff5a1f",
  "--color-coral": "#ff6b35",
  "--color-cream": "#fff4ee",
  "--color-peach": "#ffe4d6",
  "--color-charcoal": "#171717",
  "--color-brand-deep": "#d4400c",
  "--color-brand-2": "#ff7c45",
  "--color-brand-glow": "#ff8a5c",
  "--color-brand-pale": "#ffb188",
  "--color-brand-mist": "#ffcdb5",
  "--color-apricot": "#ffd2b0",
  "--color-blush": "#f0d3c1",
  "--color-peach-deep": "#ffe0cf",
  "--color-peach-soft": "#ffe9de",
  "--color-cream-soft": "#fff6f1",
  "--color-cream-pale": "#fffaf6",
};
/* Near-duplicates of the brand orange that the files use. */
const ALIASES: Record<string, string> = { "#ff5c1a": "--color-brand", "#eb5213": "--color-brand-deep" };

const source = new Map<string, Promise<string | null>>();
const made = new Map<string, string>();

function load(url: string) {
  if (!source.has(url)) source.set(url, fetch(url).then((r) => (r.ok ? r.text() : null)).catch(() => null));
  return source.get(url)!;
}

function recolor(svg: string, vars: Record<string, string>) {
  const swap = new Map<string, string>();
  for (const [token, hex] of Object.entries(ORIGINAL)) if (vars[token]) swap.set(hex, vars[token]);
  for (const [hex, token] of Object.entries(ALIASES)) if (vars[token]) swap.set(hex, vars[token]);
  return svg.replace(/#[0-9a-fA-F]{6}\b/g, (h) => swap.get(h.toLowerCase()) ?? h);
}

async function paint(img: HTMLImageElement, key: string, vars: Record<string, string>) {
  const orig = img.dataset.origSrc ?? img.getAttribute("src") ?? "";
  if (!orig.split("?")[0].endsWith(".svg")) return;
  img.dataset.origSrc = orig;
  if (!Object.keys(vars).length) {
    if (img.getAttribute("src") !== orig) img.setAttribute("src", orig);
    return;
  }
  const cacheKey = `${key}|${orig}`;
  let url = made.get(cacheKey);
  if (!url) {
    const text = await load(orig);
    if (!text) return;
    url = URL.createObjectURL(new Blob([recolor(text, vars)], { type: "image/svg+xml" }));
    made.set(cacheKey, url);
  }
  if (img.getAttribute("src") !== url) img.setAttribute("src", url);
}

/** Recolour every SVG <img> now and as new ones mount. Returns a cleanup. */
export function recolorSvgs(key: string, vars: Record<string, string>) {
  const all = () => document.querySelectorAll<HTMLImageElement>("img").forEach((img) => void paint(img, key, vars));
  all();
  const mo = new MutationObserver(() => all());
  mo.observe(document.body, { childList: true, subtree: true });
  return () => mo.disconnect();
}
