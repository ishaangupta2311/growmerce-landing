"use client";

import { useId, useState } from "react";
import { CONTACT_TOPICS, sendContact, type ContactInput } from "@/components/proto/actions";
import { D03 } from "./assets";
import Phone from "./Phone";
import PhoneComposite from "./PhoneComposite";
import ContactScreen from "./screens/ContactScreen";
import { Chevron } from "./icons";
import base from "../daylight.module.css";
import styles from "../pages.module.css";

/**
 * Four fields, hair borders, one ink button. The phone beside it mirrors the
 * message as it is written and shows the confirmation once it is sent.
 */
export default function ContactForm() {
  const id = useId();
  const [v, setV] = useState<ContactInput>({ name: "", email: "", topic: CONTACT_TOPICS[0], message: "", website: "" });
  const [err, setErr] = useState<{ field?: keyof ContactInput; msg: string } | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const set = (k: keyof ContactInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setV((x) => ({ ...x, [k]: e.target.value }));
    if (err?.field === k) setErr(null);
  };
  const a11y = (k: keyof ContactInput) => ({
    "aria-invalid": err?.field === k || undefined,
    "aria-describedby": err?.field === k ? `${id}-${k}-err` : undefined,
  });
  const note = (k: keyof ContactInput) =>
    err?.field === k ? (
      <p id={`${id}-${k}-err`} className={base.err}>
        {err.msg}
      </p>
    ) : null;

  const screen = <ContactScreen name={v.name} message={v.message} sent={state === "sent"} />;

  return (
    <div className={styles.contact}>
      <div>
        <h2 className={base.display} style={{ fontSize: "clamp(38px, 4.4vw, 64px)", maxWidth: "10ch" }}>
          Say hello.
        </h2>
        {state === "sent" ? (
          <div className={`${styles.sent} ${base.fade}`} role="status">
            <p className={base.label} style={{ color: "var(--dl-rose-ink)" }}>
              Sent
            </p>
            <p className={base.display} style={{ marginTop: 12, fontSize: 30 }}>
              Thanks, {v.name.trim().split(/\s+/)[0]}.
            </p>
            <p className={base.lede} style={{ marginTop: 10, fontSize: 15.5 }}>
              A person replies to {v.email.trim()}, usually the founder.
            </p>
          </div>
        ) : (
          <form
            noValidate
            className={styles.form}
            onSubmit={async (e) => {
              e.preventDefault();
              setState("sending");
              const r = await sendContact(v);
              if (r.ok) setState("sent");
              else {
                setState("idle");
                setErr({ field: r.field, msg: r.error });
                if (r.field) document.getElementById(`${id}-${r.field}`)?.focus();
              }
            }}
          >
            <label htmlFor={`${id}-name`} className={base.field}>
              <span>Name</span>
              <input id={`${id}-name`} {...a11y("name")} value={v.name} onChange={set("name")} autoComplete="name" className={base.input} />
              {note("name")}
            </label>
            <label htmlFor={`${id}-email`} className={base.field}>
              <span>Email</span>
              <input id={`${id}-email`} {...a11y("email")} type="email" value={v.email} onChange={set("email")} autoComplete="email" className={base.input} />
              {note("email")}
            </label>
            <label htmlFor={`${id}-topic`} className={`${base.field} ${styles.full} ${base.selectWrap}`}>
              <span>About</span>
              <select id={`${id}-topic`} value={v.topic} onChange={set("topic")} className={base.select}>
                {CONTACT_TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <Chevron />
            </label>
            <label htmlFor={`${id}-message`} className={`${base.field} ${styles.full}`}>
              <span>Message</span>
              <textarea id={`${id}-message`} {...a11y("message")} rows={5} value={v.message} onChange={set("message")} className={base.textarea} />
              {note("message")}
            </label>
            {/* Honeypot: hidden from people, filled by bots. */}
            <input tabIndex={-1} autoComplete="off" aria-hidden value={v.website} onChange={set("website")} name="website" style={{ position: "absolute", left: -9999, width: 0, height: 0, opacity: 0 }} />
            <div className={styles.full}>
              <button type="submit" disabled={state === "sending"} className={base.pill} style={{ opacity: state === "sending" ? 0.7 : 1 }}>
                {state === "sending" ? "Sending…" : "Send"}
              </button>
              <p className={base.err} role="alert" style={{ minHeight: 1 }}>
                {err && !err.field ? err.msg : null}
              </p>
            </div>
          </form>
        )}
      </div>
      <div className={styles.contactHand}>
        {D03.ready ? (
          <PhoneComposite asset={D03} className={styles.contactHandImg} sizes="(max-width: 1023px) 420px, 520px">
            {screen}
          </PhoneComposite>
        ) : (
          <Phone>{screen}</Phone>
        )}
      </div>
    </div>
  );
}
