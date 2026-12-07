"use client";

import { useId, useState, type FormEvent } from "react";
import { CONTACT_TOPICS, sendContact, type ContactInput } from "@/components/proto/actions";

export default function ContactForm() {
  const ids = useId();
  const [v, setV] = useState<ContactInput>({ name: "", email: "", store: "", topic: CONTACT_TOPICS[0], message: "", website: "" });
  const [errors, setErrors] = useState<{ field?: keyof ContactInput; error: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const set = <K extends keyof ContactInput>(k: K, val: ContactInput[K]) => setV((s) => ({ ...s, [k]: val }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    const res = await sendContact(v);
    setSending(false);
    if (!res.ok) {
      setErrors({ field: res.field, error: res.error });
      return;
    }
    setErrors(null);
    setSent(true);
  };

  if (sent) {
    return (
      <div className="card p-8 text-center" aria-live="polite">
        <p className="eyebrow text-(--green)">Sent</p>
        <h2 className="h3 mt-4">Thanks. It&apos;s on its way to the founder.</h2>
        <p className="mt-3 text-[15px] text-(--ink-2)">A person reads every one. If it&apos;s not a fit, the reply will say so.</p>
      </div>
    );
  }

  const err = (f: keyof ContactInput) => (errors?.field === f ? errors.error : null);

  return (
    <form onSubmit={submit} noValidate className="card p-7 max-md:p-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${ids}-name`} className="label">
            Your name
          </label>
          <input id={`${ids}-name`} className="input" autoComplete="name" value={v.name} onChange={(e) => set("name", e.target.value)} aria-invalid={!!err("name")} aria-describedby={err("name") ? `${ids}-name-err` : undefined} />
          {err("name") ? <p id={`${ids}-name-err`} className="error" role="alert">{err("name")}</p> : null}
        </div>
        <div>
          <label htmlFor={`${ids}-email`} className="label">
            Work email
          </label>
          <input id={`${ids}-email`} type="email" className="input" autoComplete="email" placeholder="you@yourstore.com" value={v.email} onChange={(e) => set("email", e.target.value)} aria-invalid={!!err("email")} aria-describedby={err("email") ? `${ids}-email-err` : undefined} />
          {err("email") ? <p id={`${ids}-email-err`} className="error" role="alert">{err("email")}</p> : null}
        </div>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${ids}-store`} className="label">
            Store URL <span className="font-normal text-(--ink-3)">(optional)</span>
          </label>
          <input id={`${ids}-store`} className="input" inputMode="url" autoCapitalize="off" placeholder="yourstore.com" value={v.store} onChange={(e) => set("store", e.target.value)} aria-invalid={!!err("store")} aria-describedby={err("store") ? `${ids}-store-err` : undefined} />
          {err("store") ? <p id={`${ids}-store-err`} className="error" role="alert">{err("store")}</p> : null}
        </div>
        <div>
          <label htmlFor={`${ids}-topic`} className="label">
            What is it about
          </label>
          <select id={`${ids}-topic`} className="input appearance-none" value={v.topic} onChange={(e) => set("topic", e.target.value as ContactInput["topic"])}>
            {CONTACT_TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor={`${ids}-msg`} className="label">
          Message
        </label>
        <textarea id={`${ids}-msg`} className="input" rows={5} placeholder="A line or two is plenty." value={v.message} onChange={(e) => set("message", e.target.value)} aria-invalid={!!err("message")} aria-describedby={err("message") ? `${ids}-msg-err` : undefined} />
        {err("message") ? <p id={`${ids}-msg-err`} className="error" role="alert">{err("message")}</p> : null}
      </div>

      {/* Honeypot: hidden from people, filled by bots. */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
        <label htmlFor={`${ids}-web`}>Website</label>
        <input id={`${ids}-web`} tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set("website", e.target.value)} />
      </div>

      {errors && !errors.field ? <p className="error mt-4">{errors.error}</p> : null}

      <button type="submit" disabled={sending} className="btn btn-primary mt-6 w-full sm:w-auto">
        {sending ? "Sending…" : "Send"}
      </button>
    </form>
  );
}
