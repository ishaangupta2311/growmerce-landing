"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { BarChart3, Check, Clock, Mail, MessageSquare, PanelTop, Send, ShoppingCart, Users, Workflow, X } from "lucide-react";
import { COAT, PICKS, STORE } from "./sample";
import m from "./mailer.module.css";

const templates = [
  { name: "New arrivals", img: PICKS[0].img },
  { name: "Sale", img: null },
  { name: "Back in stock", img: COAT },
];

const flow = [
  { kind: "When", text: "A cart is left behind", Icon: ShoppingCart },
  { kind: "Wait", text: "1 hour", Icon: Clock },
  { kind: "Email", text: "You left something behind", Icon: Mail },
  { kind: "Wait", text: "1 day", Icon: Clock },
  { kind: "SMS", text: "Your cart is still here", Icon: MessageSquare },
];

const people = [
  { name: "Maya Lindqvist", orders: "4 orders" },
  { name: "Tom Okafor", orders: "3 orders" },
  { name: "Inés Navarro", orders: "2 orders" },
];

const stops: { key: string; name: string; line: string; Icon: typeof Send; panel: ReactNode }[] = [
  {
    key: "campaigns",
    name: "Campaigns",
    line: "Pick a template, drag in your products and send. No code.",
    Icon: Send,
    panel: (
      <div className={m.templates}>
        {templates.map((t, i) => (
          <figure key={t.name} data-on={i === 0 ? "" : undefined}>
            <div>
              {i === 0 && <span className={m.tick}><Check size={13} strokeWidth={2.5} /></span>}
              {t.img
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={t.img} alt="" width={256} height={256} loading="lazy" />
                : <b>Sale</b>}
              <i /><i /><i />
              <u />
            </div>
            <figcaption>{t.name}</figcaption>
          </figure>
        ))}
      </div>
    ),
  },
  {
    key: "automations",
    name: "Automations",
    line: "Messages that send themselves when a shopper does something.",
    Icon: Workflow,
    panel: (
      <div className={m.flow}>
        <p className={m.label}>Abandoned cart <span>On</span></p>
        <ol>
          {flow.map(({ kind, text, Icon }) => (
            <li key={text} data-kind={kind}>
              <span><Icon size={16} strokeWidth={1.75} /></span>
              <small>{kind}</small>
              <b>{text}</b>
            </li>
          ))}
        </ol>
      </div>
    ),
  },
  {
    key: "segments",
    name: "Segments",
    line: "Group shoppers by what they bought and did. Write to just that group.",
    Icon: Users,
    panel: (
      <div className={m.segment}>
        <p className={m.label}>Segment <span>Repeat buyers</span></p>
        <p className={m.rules}>
          <span>Orders <b>2 or more</b></span>
          <i>and</i>
          <span>Last order <b>in the last 90 days</b></span>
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
    ),
  },
  {
    key: "forms",
    name: "Forms and popups",
    line: "Grow your list from your own store, with a form or a popup.",
    Icon: PanelTop,
    panel: (
      <div className={m.shop}>
        <p className={m.address}><i />{STORE.site}</p>
        <div className={m.shelf}>
          {PICKS.map((p) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={p.name} src={p.img} alt="" width={256} height={256} loading="lazy" />
          ))}
        </div>
        <div className={m.popup}>
          <X size={14} />
          <b>10% off your first order</b>
          <p>Join the list for new arrivals.</p>
          <span>you@example.com</span>
          <u>Sign me up</u>
        </div>
      </div>
    ),
  },
  {
    key: "reports",
    name: "Reports and A/B tests",
    line: "Try two versions. See opens, clicks and unsubscribes for every send.",
    Icon: BarChart3,
    panel: (
      <div className={m.report}>
        <p className={m.label}>A/B test, subject line <span>Sample data</span></p>
        <dl>
          <div style={{ "--v": "38%" } as CSSProperties}>
            <dt><b>A</b>{STORE.subject}</dt>
            <dd><i />38% opened</dd>
          </div>
          <div data-won style={{ "--v": "46%" } as CSSProperties}>
            <dt><b>B</b>{STORE.subjectB}<em>Winner</em></dt>
            <dd><i />46% opened</dd>
          </div>
        </dl>
        <ul>
          <li><b>46%</b>Opened</li>
          <li><b>12%</b>Clicked</li>
          <li><b>0.3%</b>Unsubscribed</li>
        </ul>
      </div>
    ),
  },
];

/** The product in five stops: pick one on the left, its screen shows on the right. On a phone each screen opens under its own name. */
export default function Tour() {
  const [open, setOpen] = useState(stops[0].key);
  return (
    <div className={m.tour}>
      {stops.map(({ key, name, line, Icon, panel }) => (
        <div key={key} className={m.stop} data-open={open === key ? "" : undefined}>
          <button type="button" aria-expanded={open === key} aria-controls={`tour-${key}`} onClick={() => setOpen(key)}>
            <Icon size={18} strokeWidth={1.75} aria-hidden />
            <b>{name}</b>
            <span>{line}</span>
          </button>
          <div className={m.panel} id={`tour-${key}`} hidden={open !== key} aria-hidden>{panel}</div>
        </div>
      ))}
    </div>
  );
}
