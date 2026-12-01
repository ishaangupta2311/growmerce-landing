"use client";

import Image from "next/image";
import { useState } from "react";
import { productImage } from "@/components/proto/catalog";
import Reveal from "./Reveal";
import { SearchGlyph } from "./icons";
import styles from "../shopfront.module.css";

const STEPS = [
  { n: "01", title: "Install from the Shopify App Store", body: "Straight from the listing, billed through Shopify. No developer, no replatforming." },
  { n: "02", title: "Your catalogue indexes itself", body: "Products, variants and metafields arrive through Shopify webhooks and stay current as they change." },
  { n: "03", title: "The bar matches your theme", body: "It takes on your storefront's look automatically. There is nothing to design." },
];

type Theme = "minimal" | "boutique" | "bold";
const THEMES: { id: Theme; label: string; store: string }[] = [
  { id: "minimal", label: "Minimal", store: "STUDIO 04" },
  { id: "boutique", label: "Boutique", store: "Maison Lune" },
  { id: "bold", label: "Bold", store: "LOUD GOODS" },
];
const SHIRTS = [
  { id: "linen-shirt-sage", name: "Linen Shirt, sage", price: 34 },
  { id: "linen-shirt-sky", name: "Linen Shirt, sky blue", price: 34 },
  { id: "linen-shirt-sand", name: "Linen Shirt, sand", price: 32 },
];

/** S6. Three steps, then the theme-matching demo: three CSS variable sets. */
export default function Install() {
  const [theme, setTheme] = useState<Theme>("minimal");
  const current = THEMES.find((t) => t.id === theme)!;
  return (
    <section className="wrap section">
      <Reveal className="max-w-[640px]">
        <p className="eyebrow text-(--green)">Install</p>
        <h2 className="h2 mt-5">Live in minutes, in your theme&apos;s clothes.</h2>
        <p className="mt-5 text-[17px] leading-[1.55] text-(--ink-2)">
          Install from the App Store. The bar matches your fonts, colours and corners on its own. No developer, no replatforming.
        </p>
      </Reveal>

      <div className="mt-14 grid gap-8 md:grid-cols-3 md:gap-6">
        {STEPS.map((s, i) => (
          <Reveal key={s.n} delay={i * 80} className="border-t border-(--line-strong) pt-6">
            <p className="mono text-[40px] leading-none text-(--green)">{s.n}</p>
            <h3 className="h3 mt-5">{s.title}</h3>
            <p className="mt-3 text-[15px] leading-[1.5] text-(--ink-2)">{s.body}</p>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-[15px] text-(--ink-2)">Switch the theme. Watch the bar change its clothes.</p>
          <div className="seg" role="group" aria-label="Theme">
            {THEMES.map((t) => (
              <button key={t.id} type="button" aria-pressed={theme === t.id} onClick={() => setTheme(t.id)}>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className={`${styles.theme} mt-5`} data-theme={theme}>
          <div className="t-box p-6 max-md:p-4">
            <div key={theme} className="fade">
              <div className="flex items-center justify-between">
                <span className="t-name text-[14px] tracking-[0.12em] text-[#222] uppercase">{current.store}</span>
                <span className="text-[12.5px] text-[#777]">Cart · 1</span>
              </div>
              <div className="t-bar mt-4">
                <SearchGlyph size={16} className="text-[#777]" />
                <span className="flex-1 truncate">linen shirt but not white</span>
                <button type="button" className="t-btn" tabIndex={-1}>
                  Search
                </button>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3 max-md:gap-2">
                {SHIRTS.map((p) => (
                  <div key={p.id} className="t-card">
                    <div className="relative aspect-square bg-(--cream)">
                      <Image src={productImage(p.id)} alt="" fill sizes="200px" className="object-contain p-[8%]" />
                    </div>
                    <div className="p-3 max-md:p-2">
                      <p className="t-name truncate text-[#222]">{p.name}</p>
                      <p className="mt-1 text-[13px] text-[#444]">${p.price}</p>
                      <button type="button" className="t-btn mt-2.5 h-8 w-full text-[12.5px]" tabIndex={-1}>
                        Add to cart
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <p className="mt-4 text-center text-[14px] text-(--ink-3)">Three different themes, one bar. An illustration of the matching.</p>
      </Reveal>
    </section>
  );
}
