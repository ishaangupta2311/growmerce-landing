"use client";

import s from "../prism.module.css";
import Img from "./Img";

/* Shopify live; WooCommerce and BigCommerce next. The mark and the name
   sit in one pill so the platform reads at any size. */
const PLATFORMS = [
  { name: "Shopify", src: "/img/logos/shopify-bag.svg", live: true },
  { name: "WooCommerce", src: "/img/logos/woo-bubble.svg", live: false },
  { name: "BigCommerce", src: "/img/logos/logo-bigcommerce.svg", live: false },
];

export default function PlatformMarks({ className = "" }: { className?: string }) {
  return (
    <div className={`${s.platforms} ${className}`}>
      {PLATFORMS.map((p) => (
        <span key={p.name} className={`${s.platform} ${p.live ? "" : s.platformSoon}`} title={p.live ? `${p.name} · live` : `${p.name} · next`}>
          <Img src={p.src} alt="" />
          <b>{p.name}</b>
          <i aria-hidden />
        </span>
      ))}
    </div>
  );
}
