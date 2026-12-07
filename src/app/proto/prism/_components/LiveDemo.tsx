"use client";

import { useEffect, useId, useRef, useState } from "react";
import { productImage, type Product } from "@/components/proto/catalog";
import { looksLikeFollowUp } from "@/components/proto/search-engine";
import { useSearchLog } from "@/components/proto/search-log";
import { useDemoSearch } from "@/components/proto/useDemoSearch";
import s from "../prism.module.css";
import { useFunnel } from "./funnel";
import { CheckIcon, CloseIcon, LensIcon, SendIcon } from "./icons";
import Img from "./Img";

const SAMPLES = ["linen shirt but not white", "gift for someone who loves coffee", "kava drinks", "hedphones for the train"];

/**
 * The live demo: bar, chips, the assistant's line, results with Add, a mini
 * cart with a demo checkout, and a follow-up input. It types itself until
 * the visitor touches it, and only while on screen. The panel never changes
 * height while it runs: the results area reserves two rows of cards, so
 * nothing below it moves.
 */
export default function LiveDemo() {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [inView, setInView] = useState(true);
  const { state, setInput, submit, followUp } = useDemoSearch({ samples: SAMPLES, paused: !inView, dwell: 5200 });
  const track = useSearchLog((x) => x.track);
  const { checkout, orders, markFollowUp } = useFunnel();
  const [cart, setCart] = useState<Product[]>([]);
  const [receipt, setReceipt] = useState<number | null>(null);
  const [follow, setFollow] = useState("");

  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const o = state.outcome;
  const show = state.phase === "native" || state.phase === "ai";
  const ai = state.phase === "ai";
  /* After a search, a click or focus in the bar selects the old query, so
     typing replaces it instead of appending to it. */
  const selectAll = (e: React.SyntheticEvent<HTMLInputElement>) => {
    if (state.autoplay) setInput("");
    else if (show) e.currentTarget.select();
  };

  const add = (p: Product) => {
    if (cart.some((x) => x.id === p.id)) return;
    setCart((c) => [...c, p]);
    track("cart", { id: p.id, name: p.name, price: p.price });
    setReceipt(null);
  };
  const total = cart.reduce((n, p) => n + p.price, 0);
  const placeOrder = () => {
    checkout(total);
    setReceipt(total);
    setCart([]);
  };
  const ask = (e: React.FormEvent) => {
    e.preventDefault();
    const t = follow.trim();
    if (!t) return;
    if (o && looksLikeFollowUp(t)) {
      followUp(t);
      /* The hook logs synchronously; the newest entry is this follow-up. */
      markFollowUp(useSearchLog.getState().searches[0]?.id);
    } else submit(t);
    setFollow("");
  };

  return (
    <div ref={panel} className={`${s.demoPanel} ${s.glass}`} aria-label="Try Growsearch">
      <form
        className={s.demoBar}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <LensIcon />
        <label htmlFor={`${id}-q`} className="sr-only">
          Search the demo store
        </label>
        <input
          ref={inputRef}
          id={`${id}-q`}
          className={s.demoInput}
          value={state.input}
          onChange={(e) => setInput(e.target.value)}
          onFocus={selectAll}
          onClick={selectAll}
          placeholder="Type the way you'd ask a shop assistant"
          autoComplete="off"
          spellCheck={false}
        />
        {state.input && !state.autoplay ? (
          <button
            type="button"
            className={s.demoClear}
            aria-label="Clear the search"
            onClick={() => {
              setInput("");
              inputRef.current?.focus();
            }}
          >
            <CloseIcon />
          </button>
        ) : null}
        <button type="submit" className={s.demoGo}>
          Search
        </button>
      </form>

      <div className={s.demoMeta}>
        <div className={s.chips}>
          {ai && o
            ? o.chips.map((c) => (
                <span key={c.label} className={`${s.chip} ${s.chipLight} ${c.kind === "exclude" ? s.chipLightX : ""}`}>
                  {c.label}
                </span>
              ))
            : null}
        </div>
        <p className={s.demoMsg} aria-live="polite">
          {ai && o ? <b>{o.message}</b> : show ? "Reading your sentence…" : null}
        </p>
      </div>

      <div className={s.demoResults}>
        {show && o ? (
          o.products.length ? (
            <div className={s.demoGrid}>
              {o.products.slice(0, 6).map((p, i) => (
                <div key={`${o.query}-${p.id}`} className={s.demoCard} style={{ animationDelay: `${i * 40}ms` }}>
                  <div className={s.cardImg}>
                    <Img src={productImage(p.id)} alt={p.name} />
                  </div>
                  <div className={s.cardName}>{p.name}</div>
                  <div className={s.cardRow}>
                    ${p.price}
                    <button type="button" className={`${s.add} ${cart.some((x) => x.id === p.id) ? s.added : ""}`} onClick={() => add(p)} aria-label={`Add ${p.name} to cart`}>
                      {cart.some((x) => x.id === p.id) ? "Added" : "Add"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={s.demoEmpty}>{o.message}</div>
          )
        ) : (
          <div className={s.demoEmpty}>Type anything.</div>
        )}
      </div>

      {cart.length ? (
        <div className={s.cart}>
          <span>
            {cart.length} in cart · <b>${total}</b>
          </span>
          <button type="button" className={s.cartBtn} onClick={placeOrder}>
            Checkout (demo)
          </button>
        </div>
      ) : receipt !== null ? (
        <div className={s.receipt}>
          <CheckIcon />
          Demo order placed, ${receipt}. {orders} {orders === 1 ? "order" : "orders"} this session.
        </div>
      ) : null}

      <form className={s.demoFollow} onSubmit={ask}>
        <label htmlFor={`${id}-f`} className="sr-only">
          Ask a follow-up
        </label>
        <input id={`${id}-f`} value={follow} onChange={(e) => setFollow(e.target.value)} placeholder={o ? "Follow up: only under $30, in black, cheapest first…" : "Or ask the assistant…"} autoComplete="off" />
        <button type="submit" aria-label="Send">
          <SendIcon />
        </button>
      </form>
    </div>
  );
}
