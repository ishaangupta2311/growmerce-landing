"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { GROWSEARCH_FEATURES, GROWSEARCH_HOME } from "@/lib/site-urls";
import { BAKED_RASTERS, PALETTES, type Palette } from "./palettes";
import { recolorSvgs } from "./recolorSvgs";

const BASE = "/proto/classic";

/* Live pages that exist inside the prototype; links to them stay inside it. */
const INSIDE = ["/", "/about", "/pricing", "/solutions", "/compare", "/fit", "/try", "/contact", "/help", "/products/ai-search", "/growsearch", "/growsearch/features"];

/** Where a live-site link should go inside the prototype, or null to leave it alone. */
function inside(href: string): string | null {
  let path = href;
  if (href.startsWith(GROWSEARCH_FEATURES)) path = "/growsearch/features" + href.slice(GROWSEARCH_FEATURES.length);
  else if (href.startsWith(GROWSEARCH_HOME)) path = "/growsearch" + href.slice(GROWSEARCH_HOME.length - 1).replace(/^\/$/, "");
  else if (href.startsWith("https://www.growmerce.ai")) path = href.slice("https://www.growmerce.ai".length) || "/";
  if (!path.startsWith("/") || path.startsWith(BASE)) return null;
  const [p, rest = ""] = path.split(/(?=[?#])/);
  const clean = p.replace(/\/$/, "") || "/";
  if (!INSIDE.includes(clean)) return null;
  return `${BASE}${clean === "/" ? "" : clean}${rest}`;
}

/** Write a palette's tokens onto <html>, so portals (modals) pick it up too. */
function apply(p: Palette) {
  const root = document.documentElement;
  for (const q of PALETTES) for (const k of Object.keys(q.vars)) root.style.removeProperty(k);
  for (const [k, v] of Object.entries(p.vars)) root.style.setProperty(k, v);
}

export default function PaletteFrame({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [id, setId] = useState(() => params.get("palette") ?? PALETTES[1]?.id ?? PALETTES[0].id);
  const [open, setOpen] = useState(true);
  const palette = PALETTES.find((p) => p.id === id) ?? PALETTES[0];

  // Logo, icons and illustrations are SVG files with colours baked in.
  useEffect(() => recolorSvgs(palette.id, palette.vars), [palette]);

  useEffect(() => {
    apply(palette);
    try {
      sessionStorage.setItem("gm-classic-palette", palette.id);
    } catch {}
  }, [palette]);

  // Restore the last pick when arriving without one in the address.
  useEffect(() => {
    if (params.get("palette")) return;
    try {
      const saved = sessionStorage.getItem("gm-classic-palette");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring a stored preference once
      if (saved && PALETTES.some((p) => p.id === saved)) setId(saved);
    } catch {}
  }, [params]);

  useEffect(() => () => apply({ ...PALETTES[0], vars: {} }), []);

  return (
    <div
      onClickCapture={(e) => {
        const a = (e.target as HTMLElement).closest("a");
        if (!a || a.target === "_blank" || e.metaKey || e.ctrlKey) return;
        const to = inside(a.getAttribute("href") ?? "");
        if (!to) return;
        e.preventDefault();
        router.push(to);
      }}
    >
      {children}
      {palette.rasterFilter ? (
        <style>{BAKED_RASTERS.map((n) => `img[src*="${n}"]`).join(",") + `{filter:${palette.rasterFilter}}`}</style>
      ) : null}
      <div className="fixed bottom-4 left-1/2 z-[200] -translate-x-1/2 font-sans">
        {open ? (
          <div className="flex items-center gap-1.5 rounded-full border border-black/10 bg-white/90 p-1.5 shadow-[0_18px_50px_-20px_rgba(0,0,0,0.45)] backdrop-blur-md">
            {PALETTES.map((p) => (
              <button
                key={p.id}
                type="button"
                title={p.note}
                aria-pressed={p.id === palette.id}
                onClick={() => {
                  setId(p.id);
                  router.replace(`${pathname}?palette=${p.id}`, { scroll: false });
                }}
                className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  p.id === palette.id ? "bg-black text-white" : "text-black/70 hover:bg-black/5"
                }`}
              >
                <span className="flex -space-x-1">
                  {p.swatch.map((c) => (
                    <span key={c} className="size-3.5 rounded-full ring-2 ring-white" style={{ background: c }} />
                  ))}
                </span>
                {p.name}
              </button>
            ))}
            <button type="button" onClick={() => setOpen(false)} aria-label="Hide palette switcher" className="grid size-7 place-items-center rounded-full text-black/50 hover:bg-black/5">
              ×
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setOpen(true)} className="rounded-full bg-black px-4 py-2 text-[13px] font-medium text-white shadow-lg">
            Palettes
          </button>
        )}
      </div>
    </div>
  );
}
