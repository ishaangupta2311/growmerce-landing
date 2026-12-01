"use client";

import { useId, useState } from "react";
import { CONTACT_TOPICS, sendContact, type ContactInput } from "@/components/proto/actions";

export default function ContactForm() {
  const id = useId();
  const [v, setV] = useState<ContactInput>({ name: "", email: "", store: "", topic: CONTACT_TOPICS[0], message: "", website: "" });
  const [err, setErr] = useState<{ field?: keyof ContactInput; msg: string } | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const set = (k: keyof ContactInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setV((x) => ({ ...x, [k]: e.target.value }));

  if (state === "sent")
    return (
      <div className="rounded-[16px] border border-(--border) bg-(--surface) p-8 fade">
        <p className="label text-(--good)">● Sent</p>
        <p className="h3 mt-4 text-[26px]">Thanks, {v.name.split(" ")[0]}.</p>
        <p className="mt-3 text-[15.5px] leading-[1.6] text-(--text-2)">
          It went straight to the founder. The reply will come from a person, to {v.email}.
        </p>
      </div>
    );

  const input = (k: keyof ContactInput) =>
    `mt-2 w-full rounded-[8px] border bg-(--stage) px-4 text-[15px] text-(--text) outline-none placeholder:text-(--muted) focus:border-(--signal)/60 ${
      err?.field === k ? "border-(--bad)" : "border-(--border)"
    }`;
  const note = (k: keyof ContactInput) =>
    err?.field === k ? (
      <p id={`${id}-${k}-err`} className="mt-2 text-[13.5px] text-(--bad)">
        {err.msg}
      </p>
    ) : null;
  // Every field says when it's the one in error, and which message is its.
  const a11y = (k: keyof ContactInput) => ({
    "aria-invalid": err?.field === k || undefined,
    "aria-describedby": err?.field === k ? `${id}-${k}-err` : undefined,
  });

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
          if (r.field) document.getElementById(`${id}-${r.field[0]}`)?.focus();
        }
      }}
      className="rounded-[16px] border border-(--border) bg-(--surface) p-6 sm:p-7"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-n`} className="label text-(--muted)">
            Name
          </label>
          <input id={`${id}-n`} {...a11y("name")} value={v.name} onChange={set("name")} autoComplete="name" className={`h-12 ${input("name")}`} />
          {note("name")}
        </div>
        <div>
          <label htmlFor={`${id}-e`} className="label text-(--muted)">
            Email
          </label>
          <input id={`${id}-e`} {...a11y("email")} type="email" value={v.email} onChange={set("email")} autoComplete="email" className={`h-12 ${input("email")}`} />
          {note("email")}
        </div>
        <div>
          <label htmlFor={`${id}-s`} className="label text-(--muted)">
            Store <span className="normal-case tracking-normal">(optional)</span>
          </label>
          <input id={`${id}-s`} {...a11y("store")} value={v.store} onChange={set("store")} placeholder="yourstore.com" className={`mono h-12 ${input("store")}`} />
          {note("store")}
        </div>
        <div>
          <label htmlFor={`${id}-t`} className="label text-(--muted)">
            About
          </label>
          <select id={`${id}-t`} value={v.topic} onChange={set("topic")} className={`h-12 appearance-none ${input("topic")}`}>
            {CONTACT_TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>
      <label htmlFor={`${id}-m`} className="label mt-5 block text-(--muted)">
        Message
      </label>
      <textarea id={`${id}-m`} {...a11y("message")} rows={5} value={v.message} onChange={set("message")} className={`py-3 leading-[1.55] ${input("message")}`} />
      {note("message")}
      {/* Honeypot: hidden from people, filled by bots. */}
      <input tabIndex={-1} autoComplete="off" aria-hidden value={v.website} onChange={set("website")} className="absolute -left-[9999px] h-0 w-0 opacity-0" name="website" />
      <button type="submit" disabled={state === "sending"} className="btn btn-signal mt-6 h-12 w-full sm:w-auto sm:px-8 disabled:opacity-60">
        {state === "sending" ? "Sending…" : "Send it"}
      </button>
      <p className="mt-3 min-h-[1px] text-[13.5px] text-(--bad)" role="alert">
        {err && !err.field ? err.msg : null}
      </p>
    </form>
  );
}
