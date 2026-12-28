"use client";

import { useRef, useState } from "react";
import { ArrowLeft, Check, ChevronRight, Send } from "lucide-react";
import EarlyAccess from "../_tools/EarlyAccess";
import { PRODUCTS, STORE, SUBJECTS } from "./sample";
import m from "./mailer.module.css";

const MAILER_MARK = "/img/logos/growmailer-stack.webp";

export function Access() {
  return <EarlyAccess tool="GrowMailer" source="growmailer-early-access">Get early access</EarlyAccess>;
}

/* The rest of a morning's inbox: people and errands, no brands. */
const others = [
  { from: "Maya", subject: "Sunday lunch?", preview: "Are you two still coming at one? I’ll make the", time: "8:41 am" },
  { from: "Parcel tracking", subject: "Your parcel is out for delivery", preview: "It should reach you today between 10 and 2.", time: "8:12 am" },
  { from: "Book club", subject: "Next month: we picked the long one", preview: "Sorry in advance. Meeting moved to the 14th.", time: "Yesterday" },
  { from: "Tom", subject: "Photos from the weekend", preview: "Finally sorted through them. The one of the dog", time: "Yesterday" },
];

/**
 * The opening, and the page's first toy: the visitor writes a subject line,
 * sends it, and watches it land in an inbox among the morning's other mail.
 * The landed email opens to show what was sent.
 */
export default function Hero() {
  const [subject, setSubject] = useState(STORE.subject);
  const [sent, setSent] = useState(0);
  const [landed, setLanded] = useState(false);
  const [reading, setReading] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const line = subject.trim();

  const write = (text: string) => {
    setSubject(text);
    setLanded(false);
    setReading(false);
  };
  const send = () => {
    if (!line) return;
    setSent(sent + 1);
    setLanded(true);
    setReading(false);
    /* On a phone the inbox sits under the form: bring it into view to see the email land. */
    box.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };

  return (
    <section className={m.hero} data-em-tone="bone">
      <div className={m.intro}>
        <p className={m.brand}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={MAILER_MARK} width={36} height={36} alt="" />
          GrowMailer <span>Early access</span>
        </p>
        <h1>Email marketing <em>for your store.</em></h1>
        <div className={m.aside}>
          <p className={m.lede}>Design a campaign, choose who gets it, and let automations follow up.</p>
          <Access />
          <p className={m.stores}>
            Connects to
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <span><img src="/img/logos/shopify-bag.svg" alt="" width={15} height={17} />Shopify</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <span><img src="/img/logos/woo-bubble.svg" alt="" width={25} height={15} />WooCommerce</span>
          </p>
        </div>
      </div>

      <div className={m.stage}>
        <p className={m.dare}>Go on. <em>Send one.</em></p>

        <form className={m.compose} onSubmit={(e) => { e.preventDefault(); send(); }}>
          <p className={m.label}>New campaign <span>Sample store</span></p>
          <dl>
            <div><dt>From</dt><dd>{STORE.name}</dd></div>
            <div><dt>To</dt><dd><i />All subscribers</dd></div>
          </dl>
          <label htmlFor="gm-subject">Subject line</label>
          <input id="gm-subject" type="text" value={subject} maxLength={60} autoComplete="off" spellCheck={false}
            placeholder="Write a subject line" onChange={(e) => write(e.target.value)} />
          <p className={m.ideas}>
            {SUBJECTS.map((text) => (
              <button key={text} type="button" aria-pressed={text === subject} onClick={() => write(text)}>{text}</button>
            ))}
          </p>
          <button type="submit" className={m.fire} disabled={!line || landed} data-nudge={sent === 0 ? "" : undefined}>
            {landed ? <><Check size={16} strokeWidth={2.25} />Delivered</> : <><Send size={15} strokeWidth={2} />Send it</>}
          </button>
          <p className={m.hint} aria-live="polite">
            {landed ? "It landed. Open it, or change the subject and send another." : "Nothing is really sent. This is a sample inbox."}
          </p>
        </form>

        <div className={m.mailbox} ref={box}>
          <p className={m.label}>Inbox <span>{landed ? "1 new" : "Sunday"}</span></p>
          {reading ? (
            <div className={m.reader}>
              <button type="button" onClick={() => setReading(false)}><ArrowLeft size={15} />Inbox</button>
              <h3>{line}</h3>
              <p className={m.from}><i>K</i><b>{STORE.name}</b><span>to you, 9:00 am</span></p>
              <div className={m.letter}>
                <p className={m.masthead}>{STORE.name}</p>
                <h4>{STORE.campaign}</h4>
                <p>{STORE.story}</p>
                <ul className={m.picks}>
                  {PRODUCTS.slice(0, 3).map((p) => (
                    <li key={p.id}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.img} width={256} height={256} alt="" />
                      <b>{p.name}</b>
                      <span>{p.price}</span>
                    </li>
                  ))}
                </ul>
                <u>{STORE.button}</u>
              </div>
            </div>
          ) : (
            <ul className={m.rows}>
              <li key={sent} className={m.yours} data-landed={landed ? "" : undefined}>
                <button type="button" disabled={!landed} onClick={() => setReading(true)} aria-label={landed ? `Open the email: ${line}` : undefined}>
                  <i>K</i>
                  <span><b>{STORE.name}</b><time>{landed ? "now" : "Draft"}</time></span>
                  <span>{line || "Your subject line"}</span>
                  <span>{STORE.story}</span>
                  {landed && <em>Open<ChevronRight size={13} /></em>}
                </button>
              </li>
              {others.map((o) => (
                <li key={o.subject} aria-hidden>
                  <i>{o.from[0]}</i>
                  <span><b>{o.from}</b><time>{o.time}</time></span>
                  <span>{o.subject}</span>
                  <span>{o.preview}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
