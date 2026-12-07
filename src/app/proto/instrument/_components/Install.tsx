"use client";

import Image from "next/image";
import { useState } from "react";
import { PRODUCTS, productImage } from "@/components/proto/catalog";
import Reveal from "./Reveal";

const STEPS = [
  { n: "01", t: "Install from the App Store", b: "One click from the Shopify App Store. Billing goes through Shopify; nothing to sign." },
  { n: "02", t: "Your catalogue indexes itself", b: "Products, variants, metafields and stock sync from Shopify webhooks and stay current." },
  { n: "03", t: "The bar wears your theme", b: "It reads your fonts, colours and corners and matches them. No developer, no CSS." },
];

/* Three storefronts with nothing in common, and the same bar in each. */
const THEMES = {
  Minimal: { font: "var(--font-ins-sans)", bg: "#ffffff", fg: "#111111", accent: "#111111", radius: "4px", border: "1px solid #e5e5e5", tile: "#f3f3f3", weight: 500 },
  Boutique: { font: "Georgia, 'Times New Roman', serif", bg: "#fbf6ef", fg: "#3b2a1e", accent: "#8a5a3b", radius: "16px", border: "1px solid #eadfce", tile: "#f1e7d8", weight: 400 },
  Bold: { font: "var(--font-ins-display)", bg: "#f2f5ff", fg: "#0b1440", accent: "#2346ff", radius: "0px", border: "2px solid #0b1440", tile: "#dfe6ff", weight: 700 },
} as const;

const DEMO = ["linen-shirt-sage", "linen-shirt-sky", "linen-shirt-sand"].map((id) => PRODUCTS.find((p) => p.id === id)!);

export default function Install() {
  const [theme, setTheme] = useState<keyof typeof THEMES>("Minimal");
  const t = THEMES[theme];
  return (
    <section id="install" className="border-b border-(--hair)">
      <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-10 lg:py-28">
        <Reveal className="max-w-[720px]">
          <p className="label text-(--signal)">Install</p>
          <h2 className="h2 mt-4">Three steps. No developer.</h2>
        </Reveal>
        <ol className="mt-12 grid gap-px overflow-hidden rounded-[16px] border border-(--border) bg-(--border) md:grid-cols-3">
          {STEPS.map((s, i) => (
            <Reveal as="li" key={s.n} delay={i * 80} className="bg-(--stage-2) p-6">
              <p className="mono text-[13px] text-(--signal)">{s.n}</p>
              <p className="h3 mt-5">{s.t}</p>
              <p className="mt-2 text-[15px] leading-[1.55] text-(--text-2)">{s.b}</p>
            </Reveal>
          ))}
        </ol>

        <Reveal className="mt-6 grid gap-6 rounded-[16px] border border-(--border) bg-(--surface) p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)] lg:items-center lg:gap-16 lg:p-10">
          <div>
            <p className="label text-(--muted)">Theme matching</p>
            <p className="h3 mt-4 max-w-[18ch]">Three very different storefronts. Nothing was configured.</p>
            <p className="mt-3 max-w-[40ch] text-[15px] leading-[1.55] text-(--text-2)">
              Growsearch reads your theme&apos;s fonts, colours, corners and borders, and the bar and its results inherit them.
            </p>
            <div role="group" aria-label="Storefront theme" className="mt-5 inline-flex rounded-[8px] border border-(--border) p-0.5">
              {(Object.keys(THEMES) as (keyof typeof THEMES)[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={k === theme}
                  onClick={() => setTheme(k)}
                  className={`rounded-[6px] px-3 py-1.5 text-[13px] transition-colors ${k === theme ? "bg-(--signal) text-(--stage)" : "text-(--text-2) hover:text-(--text)"}`}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>
          <div
            className="rounded-[12px] p-4 transition-[background-color,color] duration-300 sm:p-5"
            style={{ background: t.bg, color: t.fg, fontFamily: t.font }}
          >
            <div className="flex h-12 items-center gap-3 px-4 transition-all duration-300" style={{ border: t.border, borderRadius: t.radius, background: "#fff" }}>
              <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
                <circle cx="9" cy="9" r="6" />
                <path d="m14 14 4 4" strokeLinecap="round" />
              </svg>
              <span className="flex-1 truncate text-[15px]" style={{ fontWeight: t.weight }}>
                linen shirt but not white
              </span>
              <span className="hidden px-3 py-1.5 text-[12px] text-white transition-all duration-300 sm:inline" style={{ background: t.accent, borderRadius: t.radius, fontWeight: t.weight }}>
                Search
              </span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {DEMO.map((p) => (
                <div key={p.id} className="overflow-hidden transition-all duration-300" style={{ border: t.border, borderRadius: t.radius, background: "#fff" }}>
                  <div className="relative aspect-square" style={{ background: t.tile }}>
                    <Image src={productImage(p.id)} alt="" fill sizes="160px" className="object-contain p-[10%]" />
                  </div>
                  <div className="flex items-center justify-between gap-2 p-2.5">
                    <span className="truncate text-[12.5px]" style={{ fontWeight: t.weight }}>
                      {p.colour[0].toUpperCase() + p.colour.slice(1)} linen
                    </span>
                    <span className="text-[12.5px]" style={{ color: t.accent, fontWeight: 600 }}>
                      ${p.price}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
