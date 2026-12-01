"use client";

import { productImage, type Product } from "@/components/proto/catalog";
import s from "../prism.module.css";
import Img from "./Img";

/**
 * Three product cut-outs on white tiles, no names or prices: the engine's
 * answer as a picture, which is what the copy budget wants in the bento,
 * the moments and the chat. The name and price stay in the alt text.
 */
export default function Thumbs({ products, className = "", small = false }: { products: Product[]; className?: string; small?: boolean }) {
  return (
    <div className={`${s.thumbs} ${small ? s.thumbsSm : ""} ${className}`}>
      {products.slice(0, 3).map((p) => (
        <div key={p.id} className={s.thumb} title={`${p.name}, $${p.price}`}>
          <Img src={productImage(p.id)} alt={`${p.name}, $${p.price}`} />
        </div>
      ))}
    </div>
  );
}
