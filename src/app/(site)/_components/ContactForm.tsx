"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { sendContact, type ContactInput } from "@/components/proto/actions";
import { reelHref } from "./reel";
import s from "./ember.module.css";

const FIELDS = [
  { k: "name", label: "Name", type: "text", auto: "name" },
  { k: "email", label: "Business email", type: "email", auto: "email" },
  { k: "phone", label: "Contact number", type: "tel", auto: "tel" },
  { k: "store", label: "Website", type: "text", auto: "url", placeholder: "yourstore.com" },
] as const;

/** The About page's form: name, business email, contact number and website. Sends to /api/contact, which checks the same four. */
export default function ContactForm() {
  const id = useId();
  const [v, setV] = useState<ContactInput>({ name: "", email: "", phone: "", store: "", hp: "" });
  const [err, setErr] = useState<{ field?: keyof ContactInput; msg: string } | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const set = (k: keyof ContactInput) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setV((x) => ({ ...x, [k]: e.target.value }));
    if (err?.field === k) setErr(null);
  };

  if (state === "sent")
    return (
      <div className={s.sent} role="status">
        <p className={s.kicker}>● Sent</p>
        <p className={s.h3}>Thanks, {v.name.trim().split(" ")[0]}.</p>
        <p className={s.modalP}>Someone will reply to {v.email.trim()}.</p>
      </div>
    );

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
        {FIELDS.map((f) => (
          <div key={f.k} className={s.field}>
            <label htmlFor={`${id}-${f.k}`} className={s.label}>
              {f.label}
            </label>
            <input
              id={`${id}-${f.k}`}
              type={f.type}
              inputMode={f.k === "phone" ? "tel" : f.k === "store" ? "url" : undefined}
              autoComplete={f.auto}
              required
              placeholder={"placeholder" in f ? f.placeholder : undefined}
              value={v[f.k]}
              onChange={set(f.k)}
              aria-invalid={err?.field === f.k || undefined}
              aria-describedby={err?.field === f.k ? `${id}-${f.k}-err` : undefined}
              className={`${s.input} ${err?.field === f.k ? s.inputBad : ""}`}
            />
            {err?.field === f.k ? (
              <p id={`${id}-${f.k}-err`} className={s.err}>
                {err.msg}
              </p>
            ) : null}
          </div>
        ))}
      </div>
      {/* Honeypot: hidden from people, filled by bots. */}
      <input tabIndex={-1} autoComplete="off" aria-hidden value={v.hp} onChange={set("hp")} className={s.honey} name="hp" />
      <div className={s.formEnd}>
        <button type="submit" disabled={state === "sending"} className={s.pill} style={{ opacity: state === "sending" ? 0.7 : 1 }}>
          {state === "sending" ? "Sending…" : "Send"}
        </button>
        <p className={s.err} role="alert" style={{ margin: 0 }}>
          {err && !err.field ? err.msg : null}
        </p>
      </div>
      <p className={s.formNote}>
        We use the information you provide to respond to your inquiry and communicate with you about your request. Your information is handled in accordance with our{" "}
        <Link href={reelHref.privacy}>Privacy Policy</Link>.
      </p>
    </form>
  );
}
