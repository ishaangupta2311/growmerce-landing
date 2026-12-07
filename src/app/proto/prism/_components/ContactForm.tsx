"use client";

import { useId, useState } from "react";
import { CONTACT_TOPICS, sendContact, type ContactInput } from "@/components/proto/actions";
import s from "../prism.module.css";
import { ArrowIcon, CheckIcon } from "./icons";

/** The contact form on plum, white-glass fields. Sends to the live endpoint. */
export default function ContactForm() {
  const id = useId();
  const [v, setV] = useState<ContactInput>({ name: "", email: "", store: "", topic: CONTACT_TOPICS[0], message: "", website: "" });
  const [err, setErr] = useState<{ field?: keyof ContactInput; msg: string } | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const set = (k: keyof ContactInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setV((x) => ({ ...x, [k]: e.target.value }));

  if (state === "sent")
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 14, minHeight: 320, justifyContent: "center" }}>
        <span className={`${s.eyebrow} ${s.warm} ${s.onDark}`}>
          <i />
          Sent
        </span>
        <p className={`${s.display} ${s.h3}`}>Thanks, {v.name.split(" ")[0]}.</p>
        <p style={{ color: "rgba(255,255,255,.72)", fontSize: 15 }}>It went to the founder. The reply comes from a person, to {v.email}.</p>
      </div>
    );

  const cls = (k: keyof ContactInput) => `${s.field} ${s.fieldOnDark} ${err?.field === k ? s.fieldErr : ""}`;
  const a11y = (k: keyof ContactInput) => ({
    "aria-invalid": err?.field === k || undefined,
    "aria-describedby": err?.field === k ? `${id}-${k}-err` : undefined,
  });
  const note = (k: keyof ContactInput) =>
    err?.field === k ? (
      <p id={`${id}-${k}-err`} className={`${s.err} ${s.errOnDark}`}>
        {err.msg}
      </p>
    ) : null;

  return (
    <form
      noValidate
      onSubmit={async (e) => {
        e.preventDefault();
        setState("sending");
        const r = await sendContact({ ...v, store: v.store?.trim() || undefined });
        if (r.ok) setState("sent");
        else {
          setState("idle");
          setErr({ field: r.field, msg: r.error });
          if (r.field) document.getElementById(`${id}-${r.field}`)?.focus();
        }
      }}
      style={{ position: "relative" }}
    >
      <div className={s.formGrid}>
        <div>
          <label htmlFor={`${id}-name`} className={`${s.label} ${s.labelOnDark}`}>
            Name
          </label>
          <input id={`${id}-name`} {...a11y("name")} value={v.name} onChange={set("name")} autoComplete="name" className={cls("name")} />
          {note("name")}
        </div>
        <div>
          <label htmlFor={`${id}-email`} className={`${s.label} ${s.labelOnDark}`}>
            Email
          </label>
          <input id={`${id}-email`} {...a11y("email")} type="email" value={v.email} onChange={set("email")} autoComplete="email" className={cls("email")} />
          {note("email")}
        </div>
        <div>
          <label htmlFor={`${id}-store`} className={`${s.label} ${s.labelOnDark}`}>
            Store (optional)
          </label>
          <input id={`${id}-store`} {...a11y("store")} value={v.store} onChange={set("store")} placeholder="yourstore.com" autoComplete="url" className={cls("store")} />
          {note("store")}
        </div>
        <div>
          <label htmlFor={`${id}-topic`} className={`${s.label} ${s.labelOnDark}`}>
            About
          </label>
          <select id={`${id}-topic`} value={v.topic} onChange={set("topic")} className={cls("topic")}>
            {CONTACT_TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div style={{ marginTop: 16 }}>
        <label htmlFor={`${id}-message`} className={`${s.label} ${s.labelOnDark}`}>
          Message
        </label>
        <textarea id={`${id}-message`} {...a11y("message")} rows={5} value={v.message} onChange={set("message")} className={cls("message")} />
        {note("message")}
      </div>
      {/* Honeypot: hidden from people, filled by bots. */}
      <input tabIndex={-1} autoComplete="off" aria-hidden value={v.website} onChange={set("website")} className={s.honey} name="website" />
      <div style={{ marginTop: 20, display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        <button type="submit" disabled={state === "sending"} className={`${s.pill} ${s.pillOnDark} ${s.pillLg}`}>
          {state === "sending" ? "Sending…" : "Send it"} {state === "sending" ? null : <ArrowIcon />}
        </button>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13.5, color: "rgba(255,255,255,.6)" }}>
          <CheckIcon style={{ width: 14, height: 14, color: "var(--apricot)" }} /> A person replies
        </span>
      </div>
      <p className={`${s.err} ${s.errOnDark}`} role="alert" style={{ minHeight: 1 }}>
        {err && !err.field ? err.msg : null}
      </p>
    </form>
  );
}
