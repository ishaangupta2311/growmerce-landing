"use client";

import { useId, useState, type CSSProperties } from "react";

const MIN_P = 20;
const MAX_P = 5000;
const toProducts = (v: number) => Math.round(MIN_P * Math.pow(MAX_P / MIN_P, v / 100));

export function verdictFor(products: number, sessions: number): { ok: boolean; title: string; reason: string } {
  if (products < 100)
    return { ok: false, title: "Probably wait", reason: "Under about a hundred products, menus do the job in two clicks. Search rarely becomes the path shoppers take." };
  if (sessions < 5)
    return { ok: false, title: "Probably wait", reason: "Fewer than one in twenty sessions use search. Fix that first. A better bar cannot make people start using it." };
  return {
    ok: true,
    title: "Worth a trial",
    reason: `With ${products.toLocaleString("en-US")} products and ${sessions}% of sessions searching, search is a lever. The trial shows your zero-result rate from day one.`,
  };
}

/** S9 and the /fit hero: two sliders and an honest verdict. */
export default function FitCheck({ large = false }: { large?: boolean }) {
  const ids = useId();
  const [pv, setPv] = useState(62); // ~ 600 products
  const [sessions, setSessions] = useState(12);
  const products = toProducts(pv);
  const v = verdictFor(products, sessions);

  return (
    <div className={`card ${large ? "p-8 max-md:p-5" : "p-6 max-md:p-5"}`}>
      <p className="eyebrow text-(--ink-3)">Fit check</p>

      <div className="mt-6">
        <div className="flex items-baseline justify-between">
          <label htmlFor={`${ids}-p`} className="text-[15px] font-medium">
            Products in your catalogue
          </label>
          <span className="mono text-[15px]">{products.toLocaleString("en-US")}</span>
        </div>
        <input id={`${ids}-p`} type="range" min={0} max={100} value={pv} onChange={(e) => setPv(Number(e.target.value))} className="range mt-2" style={{ "--fill": `${pv}%` } as CSSProperties} aria-valuetext={`${products} products`} />
        <div className="mono flex justify-between text-[11px] text-(--ink-3)">
          <span>20</span>
          <span>5,000</span>
        </div>
      </div>

      <div className="mt-6">
        <div className="flex items-baseline justify-between">
          <label htmlFor={`${ids}-s`} className="text-[15px] font-medium">
            Sessions that use search
          </label>
          <span className="mono text-[15px]">{sessions}%</span>
        </div>
        <input id={`${ids}-s`} type="range" min={0} max={40} value={sessions} onChange={(e) => setSessions(Number(e.target.value))} className="range mt-2" style={{ "--fill": `${(sessions / 40) * 100}%` } as CSSProperties} aria-valuetext={`${sessions} percent`} />
        <div className="mono flex justify-between text-[11px] text-(--ink-3)">
          <span>0%</span>
          <span>40%</span>
        </div>
      </div>

      <div className="mt-7 border-t border-(--line) pt-5" aria-live="polite">
        <p className={`${large ? "text-[26px]" : "text-[22px]"} font-semibold tracking-[-0.01em] transition-colors duration-200 ${v.ok ? "text-(--green)" : "text-(--ink-3)"}`}>{v.title}</p>
        <p className="mt-2 text-[15px] leading-[1.5] text-(--ink-2)">{v.reason}</p>
      </div>
    </div>
  );
}
