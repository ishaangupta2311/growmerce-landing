"use client";

import { useEffect, useState } from "react";
import { Check, Clock, Mail, RotateCcw, ShoppingCart } from "lucide-react";
import { useReducedMotion } from "../_components/hooks";
import { PRODUCTS } from "./sample";
import m from "./mailer.module.css";

const item = PRODUCTS[0];

/* The abandoned-cart flow, and how long each step holds on screen. */
const steps = [
  { kind: "Trigger", text: "Cart left behind", Icon: ShoppingCart, hold: 900 },
  { kind: "Wait", text: "1 hour", Icon: Clock, hold: 1900 },
  { kind: "Email", text: "You left something behind", Icon: Mail, hold: 1500 },
  { kind: "Wait", text: "1 day", Icon: Clock, hold: 1900 },
  { kind: "Email", text: "Still thinking it over?", Icon: Mail, hold: 1200 },
] as const;
const clock = ["Sunday, 4:12 pm", "Sunday, 4:12 pm", "Sunday, 5:12 pm", "Sunday, 5:12 pm", "Monday, 5:12 pm", "Monday, 5:12 pm"];

/**
 * The page's second toy: the visitor leaves a cart, and the automation plays
 * out in a few seconds of simulated time. Buying at any point stops it, as it
 * would. `at` is the step that is running; -1 before the start,
 * `steps.length` once the flow has run out.
 */
export default function Cart() {
  const [at, setAt] = useState(-1);
  const [bought, setBought] = useState(false);
  const reduced = useReducedMotion();
  const running = at >= 0 && at < steps.length && !bought;
  const over = bought || at >= steps.length;

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setAt(at + 1), steps[at].hold);
    return () => clearTimeout(t);
  }, [at, running]);

  const start = () => {
    setBought(false);
    setAt(reduced ? steps.length : 0);
  };

  return (
    <section className={m.cart} data-em-tone="ink" id="automations">
      <div className={m.cartIn}>
        <div className={m.head}>
          <p className={m.eyebrow}>Automations</p>
          <h2>Leave a cart. <em>See what happens.</em></h2>
          <p>An automation is an email that sends itself when a shopper does something. Try the one for abandoned carts.</p>

          <div className={m.basket}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.img} width={256} height={256} alt="" loading="lazy" />
            <p><b>{item.name}</b><span>{item.price} · in the cart</span></p>
          </div>
          <div className={m.moves}>
            {at < 0 ? (
              <button type="button" data-main onClick={start}>Leave the cart</button>
            ) : over ? (
              <button type="button" data-main onClick={start}><RotateCcw size={15} />Play it again</button>
            ) : (
              <button type="button" data-main onClick={() => setBought(true)}>Buy it after all</button>
            )}
            <p aria-live="polite">
              {at < 0 ? "A few seconds here stand in for a day." : bought ? "Order placed. The flow stopped by itself." : over ? "No order, so the flow ends. Nobody is nagged." : "Or do nothing, and watch."}
            </p>
          </div>
        </div>

        <div className={m.timeline} data-idle={at < 0 ? "" : undefined}>
          <p className={m.label}>Abandoned cart <span>{at < 0 ? "Ready" : clock[Math.min(at, clock.length - 1)]}</span></p>
          <ol>
            {steps.map(({ kind, text, Icon }, i) => (
              <li key={i} data-kind={kind} data-state={bought && i >= at ? "skipped" : i < at ? "done" : i === at ? "now" : "next"}>
                <span><Icon size={16} strokeWidth={1.75} /></span>
                <small>{kind}</small>
                <b>{text}</b>
                {kind === "Wait" && <i />}
                {kind === "Email" && (
                  <div className={m.note}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.img} width={256} height={256} alt="" loading="lazy" />
                    <p><b>{text}</b><span>{item.name} is still in your cart.</span></p>
                  </div>
                )}
              </li>
            ))}
            <li data-kind="End" data-state={over ? "now" : "next"}>
              <span><Check size={16} strokeWidth={2} /></span>
              <small>End</small>
              <b>{bought ? "Order placed, flow stopped" : "Flow complete"}</b>
            </li>
          </ol>
        </div>
      </div>

      <p className={m.also}>
        <span>Also ready-made</span>
        Welcome <i>·</i> Browse abandonment <i>·</i> Order confirmation <i>·</i> Shipping update
      </p>
    </section>
  );
}
