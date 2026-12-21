import { Bell, Check, Eye, Mail, MessageSquare, PackageCheck, ShoppingCart, Truck, UserPlus } from "lucide-react";
import { Access } from "./Hero";
import Tour from "./Tour";
import { STORE } from "./sample";
import m from "./mailer.module.css";

/** One headline, then the product in five stops. */
export function Overview() {
  return (
    <section className={m.overview} data-em-tone="bone" id="tour">
      <div className={m.head}>
        <p className={m.eyebrow}>One tool</p>
        <h2>Everything you need to <em>reach your shoppers.</em></h2>
      </div>
      <Tour />
    </section>
  );
}

/** The same message on the three channels. */
export function Channels() {
  return (
    <section className={m.channels} data-em-tone="bone" id="channels">
      <div className={m.head}>
        <p className={m.eyebrow}>Channels</p>
        <h2>Email, SMS and web push, <em>side by side.</em></h2>
        <p>Send one campaign to the inbox, the phone and the browser.</p>
      </div>
      <ul aria-hidden>
        <li>
          <p className={m.label}><Mail size={14} />Email</p>
          <div className={m.inbox}>
            <i>K</i>
            <p><b>{STORE.name}</b><span>9:00 am</span></p>
            <p>{STORE.subject}</p>
            <p>{STORE.story}</p>
          </div>
        </li>
        <li>
          <p className={m.label}><MessageSquare size={14} />SMS</p>
          <p className={m.bubble}>{STORE.name}: {STORE.subject}. New knitwear, just in. {STORE.site}/winter</p>
          <p className={m.small}>Reply STOP to opt out</p>
        </li>
        <li>
          <p className={m.label}><Bell size={14} />Web push</p>
          <div className={m.push}>
            <i>K</i>
            <p><b>{STORE.subject}</b></p>
            <p>New knitwear, just in.</p>
            <p>{STORE.site}</p>
          </div>
        </li>
      </ul>
    </section>
  );
}

const ready = [
  { name: "Welcome", when: "When someone joins your list", Icon: UserPlus, via: ["Email"] },
  { name: "Abandoned cart", when: "When a cart is left behind", Icon: ShoppingCart, via: ["Email", "SMS"] },
  { name: "Browse abandonment", when: "When a product is viewed, not bought", Icon: Eye, via: ["Email"] },
  { name: "Order confirmation", when: "When an order is placed", Icon: PackageCheck, via: ["Email", "SMS"] },
  { name: "Shipping update", when: "When an order ships", Icon: Truck, via: ["Email", "SMS"] },
];

/** The automations that come ready-made. */
export function Ready() {
  return (
    <section className={m.ready} data-em-tone="bone" id="automations">
      <div className={m.split}>
        <div className={m.head}>
          <p className={m.eyebrow}>Automations</p>
          <h2>The flows every store needs, <em>already built.</em></h2>
          <p>Start from a ready-made automation, make it yours and switch it on.</p>
          <Access />
        </div>
        <ul className={m.library} aria-label="Ready-made automations">
          {ready.map(({ name, when, Icon, via }) => (
            <li key={name}>
              <span aria-hidden><Icon size={17} strokeWidth={1.75} /></span>
              <b>{name}</b>
              <small>{when}</small>
              <em>{via.join(" + ")}</em>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const inside = [
  "Drag-and-drop email editor",
  "Email templates",
  "Product picks in emails",
  "SMS and web push",
  "Ready-made automations",
  "Signup forms and popups",
  "Lists and segments",
  "A/B tests",
  "Campaign reports",
  "Shopify and WooCommerce sync",
];

const asked = [
  { q: "What is GrowMailer?", a: "An email and SMS marketing tool for online stores. You send campaigns, set up automations and grow your list, all in one place." },
  { q: "Which stores does it work with?", a: "It connects to Shopify and WooCommerce stores." },
  { q: "What does it cost?", a: "There is no price yet. GrowMailer is in early access: ask for a place and we’ll write to you." },
];

/** What is in it, as a plain list, and the three questions people ask first. */
export function Inside() {
  return (
    <section className={m.inside} data-em-tone="bone" id="inside">
      <div className={m.split}>
        <div className={m.head}>
          <p className={m.eyebrow}>What’s inside</p>
          <h2>All of it, <em>from day one.</em></h2>
        </div>
        <ul className={m.list}>
          {inside.map((item) => <li key={item}><Check size={15} strokeWidth={2.25} aria-hidden />{item}</li>)}
        </ul>
      </div>
      <div className={`${m.split} ${m.asked}`}>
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
      </div>
    </section>
  );
}
