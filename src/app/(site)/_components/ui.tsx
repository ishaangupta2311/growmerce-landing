import Link from "next/link";
import type { ReactNode } from "react";
import { productThumb, type Product } from "@/components/proto/catalog";
import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import { ArrowIcon, SearchIcon } from "./icons";
import { reelHref } from "./reel";
import s from "./ember.module.css";

/** An editorial metadata label: a bold line over a plain one, in mono. */
export function Meta({ k, v, tone = "sand", right = false, className = "" }: { k: ReactNode; v: ReactNode; tone?: "sand" | "ink"; right?: boolean; className?: string }) {
  return (
    <div className={`${tone === "ink" ? s.metaInk : s.meta} ${right ? s.metaR : ""} ${className}`}>
      <b>{k}</b>
      {v}
    </div>
  );
}

/** "Install on Shopify": the one CTA, sand on the poster and ink on bone. */
export function InstallPill({ tone = "sand", small = false, className = "", label = "Install on Shopify" }: { tone?: "sand" | "ink"; small?: boolean; className?: string; label?: string }) {
  return (
    <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className={`${tone === "ink" ? s.pillInk : s.pill} ${small ? s.pillSm : ""} ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/logos/shopify-bag.svg" alt="" width={15} height={17} />
      {label}
    </a>
  );
}

/** Its twin: the way to Growsearch for WooCommerce, whose page says how to get it. */
export function WooPill({ small = false, className = "", label = "For WooCommerce", href = reelHref.woo }: { small?: boolean; className?: string; label?: string; href?: string }) {
  return (
    <Link href={href} className={`${s.pillPaper} ${small ? s.pillSm : ""} ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/logos/woo-bubble.svg" alt="" width={25} height={15} />
      {label}
    </Link>
  );
}

export function TextLink({ href, children, className = "", external = false }: { href: string; children: ReactNode; className?: string; external?: boolean }) {
  const inner = (
    <>
      {children}
      <ArrowIcon />
    </>
  );
  if (external)
    return (
      <a href={href} className={`${s.textLink} ${className}`} target="_blank" rel="noopener noreferrer">
        {inner}
      </a>
    );
  return (
    <Link href={href} className={`${s.textLink} ${className}`}>
      {inner}
    </Link>
  );
}

/** The bone search bar with the shopper's sentence and a count. */
export function BarLine({ query, count, className = "" }: { query: string; count?: ReactNode; className?: string }) {
  return (
    <div className={`${s.bar} ${className}`}>
      <SearchIcon />
      <span className={s.barQ}>{query}</span>
      {count !== undefined ? <span className={s.barCount}>{count}</span> : null}
    </div>
  );
}

/** A product cut-out on a bone tile. */
export function Thumb({ product, className = "" }: { product: Product; className?: string }) {
  return (
    <div className={`${s.th} ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={productThumb(product.id)} alt={product.name} loading="lazy" width={256} height={256} />
    </div>
  );
}

export function Chips({ chips, onInk = false, className = "" }: { chips: { label: string; kind: string }[]; onInk?: boolean; className?: string }) {
  return (
    <ul className={`${s.chips} ${className}`} aria-label="What Growsearch understood">
      {chips.map((c, i) => (
        <li key={`${c.label}-${i}`} className={`${s.chip} ${c.kind === "fix" || c.kind === "concept" ? s.chipFix : ""} ${onInk && c.kind !== "fix" && c.kind !== "concept" ? s.chipOnInk : ""}`}>
          {c.label}
        </li>
      ))}
    </ul>
  );
}

export function SectionHead({ kicker, title, tone = "sand", children, className = "" }: { kicker: ReactNode; title: ReactNode; tone?: "sand" | "ink"; children?: ReactNode; className?: string }) {
  return (
    <div className={`${s.secHead} ${className}`}>
      <p className={s.kicker} style={tone === "ink" ? { color: "rgba(20,16,16,.7)" } : undefined}>
        {kicker}
      </p>
      <div>
        <h2 className={s.h2}>{title}</h2>
        {children}
      </div>
    </div>
  );
}

export const money = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;
