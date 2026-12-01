"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { PRODUCTS, productImage } from "@/components/proto/catalog";
import Reveal from "./Reveal";

/* "warm jacket": what a keyword index returns first, then the AI order. */
const IDS = ["wool-coat-camel", "rain-jacket-yellow", "shell-jacket-navy", "merino-beanie-rust"];
const NATIVE = [0, 1, 2, 3];
const AI = [2, 0, 3, 1];
const TOTAL = 600;
const MARK_NATIVE = 40;
const MARK_AI = 350;

/** A real-time replay of the two beats: native results, then AI ranking on top. */
export default function FastFirst() {
  const [t, setT] = useState(0);
  const raf = useRef(0);
  const box = useRef<HTMLDivElement>(null);

  const play = () => {
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const tick = (now: number) => {
      const e = Math.min(TOTAL, now - start);
      setT(e);
      if (e < TOTAL) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          io.disconnect();
          window.setTimeout(play, 300);
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf.current);
    };
  }, []);

  const order = t >= MARK_AI ? AI : NATIVE;
  const visible = t >= MARK_NATIVE;

  return (
    <section className="border-b border-(--hair) bg-(--stage-2)">
      <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-24 sm:px-10 lg:grid-cols-2 lg:items-center lg:gap-20">
        <Reveal>
          <p className="label text-(--signal)">Fast first</p>
          <h2 className="h2 mt-4">First results in milliseconds. Smarter ones a moment later.</h2>
          <p className="mt-4 max-w-[46ch] text-[17px] leading-[1.6] text-(--text-2)">
            Your native results render instantly. AI ranking lands on top of them, never instead of them. Nobody watches a
            spinner while a model makes up its mind, and nothing breaks if it has an off day.
          </p>
        </Reveal>

        <div ref={box}>
          <div className="relative h-10">
            <div className="absolute inset-x-0 top-4 h-[3px] rounded-full bg-(--border)" />
            <div className="absolute top-4 left-0 h-[3px] rounded-full bg-(--signal)" style={{ width: `${(t / TOTAL) * 100}%` }} />
            {[
              { at: MARK_NATIVE, label: "first results" },
              { at: MARK_AI, label: "AI ranking lands" },
            ].map((m) => (
              <div key={m.at} className="absolute top-0" style={{ left: `${(m.at / TOTAL) * 100}%` }}>
                <span className={`absolute top-[10px] -ml-[6px] size-3 rounded-full border-2 transition-colors ${t >= m.at ? "border-(--signal) bg-(--signal)" : "border-(--border) bg-(--stage)"}`} />
                <span className={`mono absolute top-8 -ml-2 text-[11.5px] whitespace-nowrap ${t >= m.at ? "text-(--text)" : "text-(--muted)"}`}>{m.label}</span>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-[16px] border border-(--border) bg-(--surface) p-4">
            <div className="flex items-center justify-between px-1 pb-3">
              <p className="mono text-[13px] text-(--text)">
                <span className="text-(--muted)">search ·</span> warm jacket
              </p>
              <p className="mono text-[11.5px] text-(--muted)">{t >= MARK_AI ? "AI ranked" : visible ? "native" : "…"}</p>
            </div>
            <div className="relative" style={{ height: IDS.length * 64 }}>
              {IDS.map((id, i) => {
                const p = PRODUCTS.find((x) => x.id === id)!;
                const pos = order.indexOf(i);
                return (
                  <div
                    key={id}
                    className="absolute inset-x-0 flex h-[56px] items-center gap-3 rounded-[10px] border border-(--border) bg-(--stage-2) px-3 transition-[top,opacity] duration-[420ms] ease-[var(--ease-quart)]"
                    style={{ top: pos * 64, opacity: visible ? 1 : 0 }}
                  >
                    <span className="relative size-10 overflow-hidden rounded-[6px] bg-[#EDE9E1]">
                      <Image src={productImage(id)} alt="" fill sizes="40px" className="object-contain p-0.5" />
                    </span>
                    <span className="flex-1 truncate text-[14px]">{p.name}</span>
                    <span className="mono text-[13px] text-(--text-2)">${p.price}</span>
                    <span className={`mono w-6 text-right text-[11px] ${t >= MARK_AI ? "text-(--signal)" : "text-(--muted)"}`}>#{pos + 1}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <p className="mono text-[11.5px] text-(--muted)">illustration, slowed to be visible</p>
            <button type="button" onClick={play} className="mono text-[12px] tracking-[0.12em] text-(--text-2) uppercase hover:text-(--signal)">
              ↻ Replay
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
