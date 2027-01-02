import type { CSSProperties } from "react";
import { PRODUCTS, productImage, type Product } from "@/components/proto/catalog";
import { search } from "@/components/proto/search-engine";
import { SearchIcon } from "../../_components/icons";
import { money } from "../../_components/ui";
import c from "../compare.module.css";

const QUERY = "gifts for coffee lovers";

/* Both answers are worked out here, from the site's demo shop, never written
   by hand. Keywords: a product counts when its name has one of the query's
   words in it. Growsearch: the demo engine every other page uses. */
const words = (text: string) => text.toLowerCase().match(/[a-z]+/g) ?? [];
const ASKED = new Set(words(QUERY).filter((w) => w !== "for"));
const KEYWORD = PRODUCTS.filter((p) => words(p.name).some((w) => ASKED.has(w)));
const MEANT = search(QUERY).products;

/** One search typed into one shop, answered twice. */
export default function Duel() {
  return (
    <div className={c.duel}>
      <p className={c.bar}>
        <SearchIcon />
        {QUERY}
      </p>
      <div className={c.panels}>
        <Panel name="Keyword search" line="Matches words in product names." found={KEYWORD} slots={MEANT.length} />
        <Panel name="Growsearch" line="Understands what they’re after." found={MEANT} slots={MEANT.length} sun />
      </div>
    </div>
  );
}

function Panel({ name, line, found, slots, sun = false }: { name: string; line: string; found: Product[]; slots: number; sun?: boolean }) {
  return (
    <section className={c.panel} data-sun={sun ? "" : undefined} aria-label={name}>
      <div className={c.panelTop}>
        <h2 className={c.panelName}>{name}</h2>
        <span className={c.count}>{found.length} found</span>
      </div>
      <p className={c.panelLine}>{line}</p>
      <ul className={c.tiles}>
        {found.map((p, i) => (
          <li key={p.id} className={c.tile} style={{ "--k": i } as CSSProperties}>
            <span className={c.pic}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={productImage(p.id)} alt="" width={512} height={512} />
            </span>
            <span className={c.tileName}>{p.name}</span>
            <span className={c.tilePrice}>{money(p.price)}</span>
          </li>
        ))}
        {/* The places the keyword search left empty. */}
        {Array.from({ length: Math.max(0, slots - found.length) }, (_, i) => (
          <li key={i} className={c.gap} aria-hidden />
        ))}
      </ul>
    </section>
  );
}
