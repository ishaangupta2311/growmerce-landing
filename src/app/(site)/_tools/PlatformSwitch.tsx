import Link from "next/link";
import { reelHref } from "../_components/reel";
import s from "./platform.module.css";

const PLATFORMS = [
  { key: "shopify", name: "Shopify", logo: "/img/logos/shopify-bag.svg", w: 15, h: 17, href: reelHref.pricing },
  { key: "woo", name: "WooCommerce", logo: "/img/logos/woo-bubble.svg", w: 28, h: 17, href: reelHref.wooPlans },
] as const;

/** Growsearch's plans, by platform: two links drawn as one switch. The Shopify plans are /pricing, the WooCommerce ones a scene on that page. */
export default function PlatformSwitch({ on, className = "" }: { on: "shopify" | "woo"; className?: string }) {
  return (
    <nav aria-label="Plans by platform" className={`${s.switch} ${className}`}>
      {PLATFORMS.map((p) => (
        <Link key={p.key} href={p.href} aria-current={p.key === on ? "true" : undefined}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.logo} alt="" width={p.w} height={p.h} />
          {p.name}
        </Link>
      ))}
    </nav>
  );
}
