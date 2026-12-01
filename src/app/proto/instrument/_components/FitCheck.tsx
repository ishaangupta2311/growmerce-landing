"use client";

import { useId, useState } from "react";

/* Log scale for the catalogue slider: 20 → 5,000 products. */
const MIN = Math.log(20);
const MAX = Math.log(5000);
const toProducts = (v: number) => Math.round(Math.exp(MIN + (MAX - MIN) * (v / 100)));
const round = (n: number) => (n < 100 ? n : n < 1000 ? Math.round(n / 10) * 10 : Math.round(n / 50) * 50);

export function verdict(products: number, share: number) {
  if (products < 100)
    return { ok: false, title: "Probably wait", body: "Under about a hundred products, shoppers reach anything from your menus in two clicks. Search rarely becomes the path they take." };
  if (share < 5)
    return { ok: false, title: "Probably wait", body: "Almost nobody searches yet. Growsearch makes search better; it doesn't make people start using it. Fix discovery first." };
  if (share < 12)
    return { ok: true, title: "Worth a trial", body: "Enough shoppers search that a better bar shows up in revenue. The trial will tell you on your own numbers." };
  return { ok: true, title: "Strong fit", body: "Search is a main road into your catalogue. Every zero-result search is a sale you are paying to lose." };
}

export default function FitCheck({ tone = "dark" }: { tone?: "dark" | "paper" }) {
  const [v, setV] = useState(55);
  const [share, setShare] = useState(14);
  const id = useId();
  const products = round(toProducts(v));
  const r = verdict(products, share);
  const muted = tone === "paper" ? "text-(--paper-2)" : "text-(--text-2)";
  return (
    <div className={`rounded-[16px] border p-6 ${tone === "paper" ? "border-(--paper-line) bg-(--paper-card)" : "border-(--border) bg-(--surface)"}`}>
      <div className="grid gap-7">
        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor={`${id}-p`} className={`text-[14.5px] ${muted}`}>
              Products in your catalogue
            </label>
            <span className="mono text-[18px]">{products.toLocaleString("en-US")}</span>
          </div>
          <input id={`${id}-p`} type="range" min={0} max={100} value={v} onChange={(e) => setV(+e.target.value)} className="ins-range mt-3 w-full" />
        </div>
        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor={`${id}-s`} className={`text-[14.5px] ${muted}`}>
              Sessions that use search
            </label>
            <span className="mono text-[18px]">{share}%</span>
          </div>
          <input id={`${id}-s`} type="range" min={0} max={40} value={share} onChange={(e) => setShare(+e.target.value)} className="ins-range mt-3 w-full" />
          <p className={`mt-2 text-[12.5px] ${tone === "paper" ? "text-(--paper-2)" : "text-(--muted)"}`}>Shopify reports this under Analytics → Behaviour.</p>
        </div>
      </div>
      <div className={`mt-7 border-t pt-5 ${tone === "paper" ? "border-(--paper-line)" : "border-(--border)"}`} aria-live="polite">
        <p className={`mono text-[13px] tracking-[0.14em] uppercase ${r.ok ? (tone === "paper" ? "text-(--paper-good)" : "text-(--good)") : muted}`}>
          {r.ok ? "●" : "○"} {r.title}
        </p>
        <p className={`mt-2 text-[15px] leading-[1.55] ${muted}`}>{r.body}</p>
      </div>
      <style>{`
        .ins-range{appearance:none;height:4px;border-radius:4px;background:${tone === "paper" ? "#dddbd5" : "#2a2e34"};outline:none}
        .ins-range::-webkit-slider-thumb{appearance:none;width:18px;height:18px;border-radius:50%;background:${tone === "paper" ? "#121315" : "#f5d547"};cursor:pointer;border:3px solid ${tone === "paper" ? "#fff" : "#0e0f11"};box-shadow:0 0 0 1px ${tone === "paper" ? "#121315" : "#f5d547"}}
        .ins-range::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:${tone === "paper" ? "#121315" : "#f5d547"};cursor:pointer;border:3px solid ${tone === "paper" ? "#fff" : "#0e0f11"}}
        .ins-range:focus-visible::-webkit-slider-thumb{box-shadow:0 0 0 4px rgba(245,213,71,.35)}
      `}</style>
    </div>
  );
}
