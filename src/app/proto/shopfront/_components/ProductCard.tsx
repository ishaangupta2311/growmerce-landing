"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { CATEGORY_LABEL, productImage, type Product } from "@/components/proto/catalog";
import { Bag } from "./icons";
import styles from "../shopfront.module.css";

/**
 * One tile in the fictional store: the cut-out photo on cream, name, price,
 * and the store's own sage "Add" button. Photos that have not been generated
 * yet fall back to a quiet cream tile.
 */
export default function ProductCard({
  product,
  added,
  onAdd,
  onOpen,
  delay = 0,
  leaving,
  dim,
  enter = "rise",
}: {
  product: Product;
  added: boolean;
  onAdd: (p: Product) => void;
  onOpen?: (p: Product) => void;
  delay?: number;
  leaving?: boolean;
  dim?: boolean;
  enter?: "rise" | "slide";
}) {
  const [missing, setMissing] = useState(false);
  return (
    <article
      className={`${styles.pcard} ${enter === "slide" ? "slide-in" : "card-in"}`}
      data-id={product.id}
      data-leaving={leaving ? "true" : undefined}
      style={{ "--delay": `${delay}ms`, opacity: dim ? 0.6 : undefined } as CSSProperties}
    >
      <button type="button" className={`${styles.tile} block w-full cursor-pointer text-left`} onClick={() => onOpen?.(product)} aria-label={`Open ${product.name}, ${product.colour}`}>
        {missing ? (
          <span className={styles.tileEmpty}>
            <span className="eyebrow text-[10px] opacity-70">{CATEGORY_LABEL[product.category]}</span>
          </span>
        ) : (
          <Image
            src={productImage(product.id)}
            alt=""
            fill
            sizes="(max-width: 767px) 45vw, 220px"
            draggable={false}
            onError={() => setMissing(true)}
          />
        )}
      </button>
      <div className={styles.meta}>
        <p className={styles.name}>
          {product.name}
          <span className={styles.colour}>, {product.colour}</span>
        </p>
        <p className={styles.price}>${product.price}</p>
        <div className={styles.row}>
          <button type="button" className={styles.add} data-added={added} onClick={() => onAdd(product)}>
            {added ? "Added ✓" : "Add"}
          </button>
          <span className={styles.bag} aria-hidden>
            <Bag size={14} />
          </span>
        </div>
      </div>
    </article>
  );
}
