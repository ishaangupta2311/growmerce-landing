"use client";

import { useId, useState, type FormEvent } from "react";
import { CONTACT_TOPICS, sendContact, type ContactInput } from "@/components/proto/actions";
import { Label, PillButton } from "./ui";

/** The contact form, on glass. Validation is the shared action's; nothing is sent until it passes. */
export default function ContactForm() {
  const ids = useId();
  const [v, setV] = useState<ContactInput>({ name: "", email: "", store: "", topic: CONTACT_TOPICS[0], message: "", website: "" });
  const [errors, setErrors] = useState<{ field?: keyof ContactInput; error: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const set = <K extends keyof ContactInput>(k: K, val: ContactInput[K]) => setV((st) => ({ ...st, [k]: val }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    const res = await sendContact(v);
    setSending(false);
    if (!res.ok) {
      setErrors({ field: res.field, error: res.error });
      // The field in question takes focus, with its error line described to it.
      if (res.field) document.getElementById(`${ids}-${res.field}`)?.focus();
      return;
    }
    setErrors(null);
    setSent(true);
  };

  if (sent) {
    return (
      <div className="ln-glass p-8 text-center" aria-live="polite">
        <Label dot>Sent</Label>
        <h3 className="ln-h3 mt-4">Thanks. It&apos;s with the founder.</h3>
      </div>
    );
  }

  const err = (f: keyof ContactInput) => (errors?.field === f ? errors.error : null);
  const field = (f: keyof ContactInput) => ({
    "aria-invalid": !!err(f),
    "aria-describedby": err(f) ? `${ids}-${f}-err` : undefined,
  });
  const errLine = (f: keyof ContactInput) =>
    err(f) ? (
      <p id={`${ids}-${f}-err`} className="ln-error" role="alert">
        {err(f)}
      </p>
    ) : null;

  return (
    <form onSubmit={submit} noValidate className="ln-glass p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${ids}-name`} className="ln-label">
            Name
          </label>
          <input id={`${ids}-name`} className="ln-field mt-2" autoComplete="name" value={v.name} onChange={(e) => set("name", e.target.value)} {...field("name")} />
          {errLine("name")}
        </div>
        <div>
          <label htmlFor={`${ids}-email`} className="ln-label">
            Email
          </label>
          <input id={`${ids}-email`} type="email" className="ln-field mt-2" autoComplete="email" placeholder="you@yourstore.com" value={v.email} onChange={(e) => set("email", e.target.value)} {...field("email")} />
          {errLine("email")}
        </div>
      </div>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${ids}-store`} className="ln-label">
            Store URL <span className="normal-case tracking-normal opacity-60">· optional</span>
          </label>
          <input id={`${ids}-store`} className="ln-field mt-2" inputMode="url" autoCapitalize="off" placeholder="yourstore.com" value={v.store} onChange={(e) => set("store", e.target.value)} {...field("store")} />
          {errLine("store")}
        </div>
        <div>
          <label htmlFor={`${ids}-topic`} className="ln-label">
            About
          </label>
          <select id={`${ids}-topic`} className="ln-field mt-2" value={v.topic} onChange={(e) => set("topic", e.target.value as ContactInput["topic"])}>
            {CONTACT_TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="mt-5">
        <label htmlFor={`${ids}-message`} className="ln-label">
          Message
        </label>
        <textarea id={`${ids}-message`} className="ln-field mt-2" rows={5} placeholder="A line or two is plenty." value={v.message} onChange={(e) => set("message", e.target.value)} {...field("message")} />
        {errLine("message")}
      </div>
      {/* Honeypot: hidden from people, filled by bots. */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
        <label htmlFor={`${ids}-web`}>Website</label>
        <input id={`${ids}-web`} tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set("website", e.target.value)} />
      </div>
      {errors && !errors.field ? <p className="ln-error mt-4">{errors.error}</p> : null}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <PillButton type="submit" disabled={sending} className="w-full sm:w-auto">
          {sending ? "Sending…" : "Send"}
        </PillButton>
        <p className="ln-label">Read by the founder</p>
      </div>
    </form>
  );
}
