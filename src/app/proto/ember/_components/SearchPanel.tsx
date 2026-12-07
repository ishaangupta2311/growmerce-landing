"use client";

import { looksLikeFollowUp, refine, SAMPLE_FOLLOW_UPS, type SearchOutcome } from "@/components/proto/search-engine";
import { useSearchLog } from "@/components/proto/search-log";
import { useDemoSearch } from "@/components/proto/useDemoSearch";
import { CheckIcon, PlusIcon, SearchIcon } from "../../../(site)/_components/icons";
import { Chips, SectionHead, Thumb, money } from "../../../(site)/_components/ui";
import s from "../../../(site)/_components/ember.module.css";

/* Three chips, each a different behaviour: an exclusion, recovery from something unstocked, a typo. */
const CHIPS = ["linen shirt but not white", "kava drinks", "hedphones for the train"];

/**
 * Whether typed text refines the answer on screen. Nonsense after a search
 * ("xyzzq") passes looksLikeFollowUp (no known words) but changes nothing:
 * no readings and the same products. That is not a follow-up, so it runs as
 * a fresh search and the shopper gets an answer about what they typed.
 */
function refines(prev: SearchOutcome, text: string) {
  if (!looksLikeFollowUp(text)) return false;
  const next = refine(prev, text);
  if (next.readings.length) return true;
  return next.products.length !== prev.products.length || next.products.some((p, i) => p.id !== prev.products[i]?.id);
}

/** "Try it.": the real search UI, big and typeable, in warm glass on ink. */
export default function SearchPanel() {
  const { state, setInput, submit, followUp } = useDemoSearch({ autoplay: false });
  const track = useSearchLog((st) => st.track);
  const cart = useSearchLog((st) => st.cart);
  const inCart = (id: string) => cart.some((e) => e.productId === id);
  const o = state.outcome;
  const ai = state.phase === "ai";

  return (
    <section id="demo" className={`${s.inkSec} ${s.secPad} ${s.anchor}`} data-em-tone="ink">
      <div className={s.wrap}>
        <SectionHead kicker="01 / Demo" title="Try it." />
        <div className={s.demoPanel}>
          <form
            className={s.demoForm}
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              const t = state.input.trim();
              if (!t) return;
              if (o && refines(o, t)) followUp(t);
              else submit(t);
            }}
          >
            <SearchIcon />
            <input className={s.demoInput} value={state.input} onChange={(e) => setInput(e.target.value)} placeholder="Ask for anything…" aria-label="Search the demo store" autoComplete="off" spellCheck={false} />
            <button type="submit" className={s.demoSubmit}>
              Search
            </button>
          </form>
          <div className={s.demoChips}>
            {CHIPS.map((q) => (
              <button key={q} type="button" className={s.demoChip} onClick={() => submit(q)}>
                {q}
              </button>
            ))}
          </div>
          <div className={s.demoBody} aria-live="polite">
            {o ? (
              <>
                <div className={s.demoMsg}>
                  <span className={o.recovery ? s.demoMsgRecover : undefined} style={{ opacity: ai ? 1 : 0.4, transition: "opacity .4s" }}>
                    {ai ? o.message : "…"}
                  </span>
                  {ai ? <Chips chips={o.chips} onInk /> : null}
                </div>
                <ul className={s.demoGrid}>
                  {o.products.slice(0, 6).map((p, i) => {
                    const added = inCart(p.id);
                    return (
                      <li key={`${o.query}-${p.id}`} className={s.demoTile} style={{ animationDelay: `${i * 50}ms` }}>
                        <Thumb product={p} />
                        <div className={s.demoTileName}>{p.name}</div>
                        <div className={s.demoTileRow}>
                          <span className={s.mono}>{money(p.price)}</span>
                          <button type="button" className={`${s.demoAdd} ${added ? s.demoAdded : ""}`} aria-label={added ? `${p.name} added to cart` : `Add ${p.name} to cart`} disabled={added} onClick={() => track("cart", p)}>
                            {added ? (
                              <>
                                <CheckIcon />
                                Added
                              </>
                            ) : (
                              <PlusIcon />
                            )}
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <div className={s.demoFollow}>
                  <span className={s.mono}>Follow up</span>
                  {SAMPLE_FOLLOW_UPS.map((f) => (
                    <button key={f} type="button" className={s.demoChip} onClick={() => followUp(f)}>
                      {f}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <p className={s.demoEmpty}>Results land here.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
