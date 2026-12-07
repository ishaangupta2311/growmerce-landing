"use client";

import Image from "next/image";
import { useMemo } from "react";
import { productImage, type Product } from "@/components/proto/catalog";
import { useSearchLog } from "@/components/proto/search-log";

const money = (n: number) => `$${n.toFixed(2)}`;

export function useCart() {
  const cart = useSearchLog((s) => s.cart);
  const track = useSearchLog((s) => s.track);
  // Stable between cart changes, so components that pass these on (the 3D
  // wall's pointer handlers) don't rebuild every render.
  return useMemo(() => {
    const ids = new Set(cart.map((c) => c.productId));
    return {
      ids,
      inCart: (id: string) => ids.has(id),
      count: cart.length,
      add: (p: Product) => track("cart", { id: p.id, name: productName(p), price: p.price }),
      click: (p: Product) => track("click", { id: p.id, name: productName(p), price: p.price }),
    };
  }, [cart, track]);
}

/** "Linen Shirt, sage": the colour is part of the name wherever a range has several. */
export function productName(p: Product) {
  return ["shirts", "footwear", "accessories"].includes(p.category) || p.id.startsWith("linen")
    ? `${p.name}, ${p.colour}`
    : p.name;
}

export function AddButton({ p, compact = false, tone = "dark" }: { p: Product; compact?: boolean; tone?: "dark" | "paper" }) {
  const { inCart, add } = useCart();
  const added = inCart(p.id);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        if (!added) add(p);
      }}
      aria-label={added ? `${productName(p)} added to cart` : `Add ${productName(p)} to cart`}
      className={`inline-flex shrink-0 items-center justify-center rounded-[6px] font-semibold transition-colors ${
        compact ? "h-7 px-2.5 text-[12px]" : "h-8 px-3 text-[12.5px]"
      } ${
        added
          ? tone === "paper"
            ? "bg-(--paper-line) text-(--paper-2)"
            : "bg-(--surface-2) text-(--text-2)"
          : "bg-(--signal) text-(--stage) hover:bg-(--signal-hover)"
      }`}
    >
      {added ? "Added ✓" : "Add"}
    </button>
  );
}

/** A result card: cream photo tile, name, mono price, Add. */
export function ResultCard({ p, index = 0, dim = false }: { p: Product; index?: number; dim?: boolean }) {
  const { click } = useCart();
  return (
    <article
      onClick={() => click(p)}
      className={`group @container overflow-hidden rounded-[12px] border border-(--border) bg-(--surface) transition-[opacity,transform] duration-300 rise ${dim ? "opacity-40" : ""}`}
      style={{ animationDelay: `${index * 40}ms` }}
    >
      <div className="relative aspect-square bg-[#EDE9E1]">
        <Image
          src={productImage(p.id)}
          alt={productName(p)}
          fill
          sizes="(min-width: 1024px) 200px, 45vw"
          className="object-contain p-[8%] transition-transform duration-500 group-hover:scale-[1.04]"
        />
        {p.bestseller ? (
          <span className="label absolute top-2 left-2 rounded-[4px] bg-(--stage)/85 px-1.5 py-1 text-[9.5px] text-(--text)">Bestseller</span>
        ) : null}
      </div>
      <div className="flex flex-col gap-2 p-2.5 @[160px]:flex-row @[160px]:items-end @[160px]:justify-between @[160px]:p-3">
        <div className="min-w-0">
          <p className="truncate text-[13px] leading-tight text-(--text)">{productName(p)}</p>
          <p className="mono mt-1 text-[12.5px] text-(--text-2)">{money(p.price)}</p>
        </div>
        <AddButton p={p} compact />
      </div>
    </article>
  );
}

/** A list row: 56px photo, name, blurb, price, Add. */
export function ResultRow({ p, struck = false }: { p: Product; struck?: boolean }) {
  return (
    <div className="flex items-center gap-4 py-3">
      <div className="relative size-14 shrink-0 overflow-hidden rounded-[8px] bg-[#EDE9E1]">
        <Image src={productImage(p.id)} alt="" fill sizes="56px" className="object-contain p-1" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14.5px] text-(--text)">{productName(p)}</p>
        <p className="truncate text-[13px] text-(--muted)">{p.blurb}</p>
      </div>
      <p className={`mono text-[14px] transition-colors duration-150 ${struck ? "text-(--muted) line-through" : "text-(--text)"}`}>{money(p.price)}</p>
      <AddButton p={p} compact />
    </div>
  );
}
