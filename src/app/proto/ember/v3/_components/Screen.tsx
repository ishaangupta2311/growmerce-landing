import { productThumb } from "@/components/proto/catalog";
import type { SearchOutcome } from "@/components/proto/search-engine";
import { SearchIcon } from "../../_components/icons";
import { money } from "../../_components/ui";
import v from "../v3.module.css";

/**
 * The storefront search on a phone screen, drawn from an engine outcome.
 * `grid` is the hero's two-up shelf; `list` is the taller answer used when
 * the shop doesn't sell what was asked for. `input` overrides the bar while
 * the demo is still typing.
 */
export default function Screen({ outcome, input, typing = false, layout = "grid" }: { outcome: SearchOutcome | null; input?: string; typing?: boolean; layout?: "grid" | "list" }) {
  const q = input ?? outcome?.query ?? "";
  return (
    <div className={`${v.scr} ${typing ? v.scrStale : ""}`}>
      <div className={v.scrBar}>
        <SearchIcon />
        <span>{q}</span>
        {typing ? <i className={v.scrCaret} aria-hidden /> : null}
      </div>
      {outcome ? (
        <>
          <p className={outcome.recovery ? v.scrNote : v.scrMsg}>{outcome.message}</p>
          <ul className={layout === "grid" ? v.scrGrid : v.scrList}>
            {outcome.products.slice(0, 4).map((p, i) => (
              <li key={`${outcome.query}-${p.id}`} className={v.scrTile} style={{ animationDelay: `${i * 70}ms` }}>
                <div className={v.scrImg}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={productThumb(p.id)} alt="" width={256} height={256} />
                </div>
                <div className={v.scrText}>
                  <span className={v.scrName}>{p.name}</span>
                  <span className={v.scrPrice}>{money(p.price)}</span>
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}
