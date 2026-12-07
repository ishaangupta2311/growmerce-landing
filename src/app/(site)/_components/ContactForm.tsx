"use client";

import { useId, useState } from "react";
import { CONTACT_TOPICS, sendContact, type ContactInput } from "@/components/proto/actions";
import s from "./ember.module.css";

/** The contact form in a warm-glass card. Sends to /api/contact, which asks for the same fields as this. */
export default function ContactForm() {
  const id = useId();
  const [v, setV] = useState<ContactInput>({ name: "", company: "", email: "", phone: "", topic: CONTACT_TOPICS[0], message: "", website: "" });
  const [err, setErr] = useState<{ field?: keyof ContactInput; msg: string } | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const set = (k: keyof ContactInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setV((x) => ({ ...x, [k]: e.target.value }));
    if (err?.field === k) setErr(null);
  };

  if (state === "sent")
    return (
      <div className={s.sent} role="status">
        <p className={s.kicker}>● Sent</p>
        <p className={s.h3}>Thanks, {v.name.split(" ")[0]}.</p>
        <p className={s.modalP}>Sent. Someone will reply to {v.email}.</p>
      </div>
    );

  const a11y = (k: keyof ContactInput) => ({
    "aria-invalid": err?.field === k || undefined,
    "aria-describedby": err?.field === k ? `${id}-${k}-err` : undefined,
    className: `${s.input} ${err?.field === k ? s.inputBad : ""}`,
  });
  const note = (k: keyof ContactInput) =>
    err?.field === k ? (
      <p id={`${id}-${k}-err`} className={s.err}>
        {err.msg}
      </p>
    ) : null;

  return (
    <form
      noValidate
      className={s.form}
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
      <div className={s.formRow}>
        <div className={s.field}>
          <label htmlFor={`${id}-name`} className={s.label}>
            Name
          </label>
          <input id={`${id}-name`} {...a11y("name")} value={v.name} onChange={set("name")} autoComplete="name" />
          {note("name")}
        </div>
        <div className={s.field}>
          <label htmlFor={`${id}-company`} className={s.label}>
            Company name
          </label>
          <input id={`${id}-company`} {...a11y("company")} value={v.company} onChange={set("company")} autoComplete="organization" />
          {note("company")}
        </div>
        <div className={s.field}>
          <label htmlFor={`${id}-email`} className={s.label}>
            Email
          </label>
          <input id={`${id}-email`} {...a11y("email")} type="email" value={v.email} onChange={set("email")} autoComplete="email" />
          {note("email")}
        </div>
        <div className={s.field}>
          <label htmlFor={`${id}-phone`} className={s.label}>
            Phone number
          </label>
          <input id={`${id}-phone`} {...a11y("phone")} type="tel" inputMode="tel" value={v.phone} onChange={set("phone")} autoComplete="tel" />
          {note("phone")}
        </div>
        <div className={s.field}>
          <label htmlFor={`${id}-topic`} className={s.label}>
            About
          </label>
          <select id={`${id}-topic`} value={v.topic} onChange={set("topic")} className={s.input}>
            {CONTACT_TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className={s.field}>
        <label htmlFor={`${id}-message`} className={s.label}>
          Any growth challenge? · optional
        </label>
        <textarea id={`${id}-message`} {...a11y("message")} rows={5} maxLength={5000} value={v.message} onChange={set("message")} placeholder="e.g. traffic is up but sales aren't" />
        {note("message")}
      </div>
      {/* Honeypot: hidden from people, filled by bots. */}
      <input tabIndex={-1} autoComplete="off" aria-hidden value={v.website} onChange={set("website")} className={s.honey} name="website" />
      <div className={s.formEnd}>
        <button type="submit" disabled={state === "sending"} className={s.pill} style={{ opacity: state === "sending" ? 0.7 : 1 }}>
          {state === "sending" ? "Sending…" : "Send it"}
        </button>
        <p className={s.err} role="alert" style={{ margin: 0 }}>
          {err && !err.field ? err.msg : null}
        </p>
      </div>
    </form>
  );
}
