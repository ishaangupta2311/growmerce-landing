import type { ReactNode } from "react";
import { productThumb } from "@/components/proto/catalog";
import type { SearchOutcome } from "@/components/proto/search-engine";
import { SearchIcon } from "../../../(site)/_components/icons";
import { Chips, money } from "../../../(site)/_components/ui";
import s from "../../../(site)/_components/ember.module.css";

/** A CSS iPhone with a cream screen (stand-in for E-08), 300×612 at rest. */
export function Phone({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`${s.phone} ${className}`}>
      <div className={s.phoneScreen}>
        <div className={s.island} aria-hidden />
        {children}
      </div>
    </div>
  );
}

/**
 * The Growsearch UI on a phone screen, drawn from an engine outcome so every
 * phone on the site tells the truth. `input` overrides the bar while a
 * typewriter is running.
 */
export function PhoneScreen({ outcome, input, typing = false, max = 3, chips = false }: { outcome: SearchOutcome | null; input?: string; typing?: boolean; max?: number; chips?: boolean }) {
  const q = input ?? outcome?.query ?? "";
  return (
    <div className={s.screenIn}>
      <div className={s.screenBar}>
        <SearchIcon />
        <span>{q}</span>
        {typing ? <i className={s.caret} aria-hidden /> : null}
      </div>
      {outcome ? (
        <>
          {chips && outcome.chips.length ? <Chips chips={outcome.chips} className={s.screenChips} /> : null}
          <p className={s.screenMsg}>{outcome.message}</p>
          <ul className={s.screenList}>
            {outcome.products.slice(0, max).map((p) => (
              <li key={p.id} className={s.screenItem}>
                <div className={s.screenImg}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={productThumb(p.id)} alt="" loading="lazy" width={256} height={256} />
                </div>
                <span className={s.screenName}>{p.name}</span>
                <span className={s.screenPrice}>{money(p.price)}</span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className={s.screenEmpty}>{typing ? "" : "Type the way you talk."}</p>
      )}
    </div>
  );
}
