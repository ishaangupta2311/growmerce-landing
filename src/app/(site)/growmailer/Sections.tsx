import type { CSSProperties } from "react";
import { X } from "lucide-react";
import { PRODUCTS, STORE, SUBJECTS } from "./sample";
import m from "./mailer.module.css";

const people = [
  { name: "Maya Lindqvist", orders: "4 orders" },
  { name: "Tom Okafor", orders: "3 orders" },
  { name: "Inés Navarro", orders: "2 orders" },
];

/** The other three jobs, one card each: who gets it, how they join, what worked. */
export function Rest() {
  return (
    <section className={m.rest} data-em-tone="bone" id="more">
      <div className={m.head}>
        <p className={m.eyebrow}>And the rest</p>
        <h2>Who gets it. How they join. <em>What worked.</em></h2>
      </div>
      <ul>
        <li>
          <div className={m.tray} aria-hidden>
            <div className={m.segment}>
              <p className={m.label}>Segment <span>Repeat buyers</span></p>
              <p className={m.rules}>
                <span>Orders <b>2 or more</b></span>
                <i>and</i>
                <span>Last order <b>in 90 days</b></span>
              </p>
              <ul>
                {people.map((p) => (
                  <li key={p.name}>
                    <span>{p.name.split(" ").map((w) => w[0]).join("")}</span>
                    <b>{p.name}</b>
                    <small>{p.orders}</small>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <h3>Lists and segments</h3>
          <p>Group subscribers by what they bought and did. Write to just that group.</p>
        </li>
        <li>
          <div className={m.tray} aria-hidden>
            <div className={m.shop}>
              <p className={m.address}><i />{STORE.site}</p>
              <div className={m.shelf}>
                {PRODUCTS.slice(0, 3).map((p) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={p.id} src={p.img} alt="" width={256} height={256} loading="lazy" />
                ))}
              </div>
              <div className={m.popup}>
                <X size={14} />
                <b>10% off your first order</b>
                <span>you@example.com</span>
                <u>Sign me up</u>
              </div>
            </div>
          </div>
          <h3>Signup forms and popups</h3>
          <p>Grow your list from your own store, with a form or a popup.</p>
        </li>
        <li>
          <div className={m.tray} aria-hidden>
            <div className={m.report}>
              <p className={m.label}>A/B test <span>Sample data</span></p>
              <dl>
                <div style={{ "--v": "38%" } as CSSProperties}>
                  <dt><b>A</b>{SUBJECTS[0]}</dt>
                  <dd><i />38% opened</dd>
                </div>
                <div data-won style={{ "--v": "46%" } as CSSProperties}>
                  <dt><b>B</b>{SUBJECTS[1]}</dt>
                  <dd><i />46% opened<em>Winner</em></dd>
                </div>
              </dl>
            </div>
          </div>
          <h3>A/B tests and reports</h3>
          <p>Try two versions. See opens, clicks and unsubscribes for every send.</p>
        </li>
      </ul>
    </section>
  );
}

const asked = [
  { q: "What is GrowMailer?", a: "An email marketing tool for online stores. You design campaigns, set up automations and grow your list, all in one place." },
  { q: "Which stores does it work with?", a: "It connects to Shopify and WooCommerce stores." },
  { q: "What does it cost?", a: "There is no price yet. GrowMailer is in early access: ask for a place and we’ll write to you." },
];

/** The three questions people ask first. */
export function Asked() {
  return (
    <section className={m.asked} data-em-tone="bone" id="questions">
      <div className={m.head}>
        <p className={m.eyebrow}>Questions</p>
        <h2>Good <em>to know.</em></h2>
      </div>
      <div>
        {asked.map(({ q, a }, i) => (
          <details key={q} open={i === 0}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
