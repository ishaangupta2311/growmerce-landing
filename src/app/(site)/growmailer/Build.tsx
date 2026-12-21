"use client";

import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { PRODUCTS, STORE } from "./sample";
import m from "./mailer.module.css";

const MOST = 3;

/** The editor, with one thing to try: pick products on the left and they are set into the email on the right. */
export default function Build() {
  const [picked, setPicked] = useState(["sweater", "beanie"]);
  const toggle = (id: string) =>
    setPicked((now) => (now.includes(id) ? now.filter((p) => p !== id) : [...now, id].slice(-MOST)));
  const chosen = picked.map((id) => PRODUCTS.find((p) => p.id === id)!);

  return (
    <section className={m.build} data-em-tone="bone" id="editor">
      <div className={m.head}>
        <p className={m.eyebrow}>The editor</p>
        <h2>Pick a product. <em>It’s in the email.</em></h2>
        <p>A drag-and-drop editor with templates, and your store’s catalogue one click away.</p>
      </div>

      <div className={m.window}>
        <div className={m.bar} aria-hidden>
          <p className={m.doc}><b>{STORE.campaign}</b><span>Draft, saved</span></p>
          <p className={m.actions}><span>Templates</span><span>Preview</span><span data-solid>Schedule</span></p>
        </div>
        <div className={m.work}>
          <div className={m.rail}>
            <p className={m.label}>Your products <span>{picked.length} of {MOST}</span></p>
            <ul>
              {PRODUCTS.map((p) => {
                const on = picked.includes(p.id);
                return (
                  <li key={p.id}>
                    <button type="button" aria-pressed={on} onClick={() => toggle(p.id)}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.img} width={256} height={256} alt="" loading="lazy" />
                      <b>{p.name}</b>
                      <span>{p.price}</span>
                      <i aria-hidden>{on ? <Check size={13} strokeWidth={2.5} /> : <Plus size={13} strokeWidth={2.5} />}</i>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className={m.canvas} aria-live="polite">
            <div className={m.email}>
              <p className={m.masthead}>{STORE.name}</p>
              <h3>{STORE.campaign}</h3>
              <p>{STORE.story}</p>
              <div className={m.slot}>
                <span className={m.tag}>Products</span>
                {chosen.length ? (
                  <ul className={m.picks} data-n={chosen.length}>
                    {chosen.map((p) => (
                      <li key={p.id}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.img} width={256} height={256} alt="" />
                        <b>{p.name}</b>
                        <span>{p.price}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={m.empty}>Pick a product to place it here.</p>
                )}
              </div>
              <u>{STORE.button}</u>
              <p className={m.fine}>Unsubscribe · Update preferences</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
