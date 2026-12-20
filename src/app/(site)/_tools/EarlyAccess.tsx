"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useModal } from "@/components/proto/useModal";
import { normaliseStoreInput } from "@/lib/store-domain";
import { ArrowIcon, CloseIcon } from "../_components/icons";
import s from "../_components/ember.module.css";
import t from "./tools.module.css";
import a from "./early-access.module.css";

/* Character-for-character the check in /api/waitlist (and InstallWaitlist), so
   a typo is answered by our sentence rather than a 400. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Asks = {
  /** The tool's name, over the form. */
  tool: string;
  /** Recorded on the `marketing.waitlist` row, so each tool's signups can be told apart. */
  source: string;
  /** A tool for a store asks which one. Otherwise the row's storefront is the domain of their email. */
  store?: boolean;
};

/**
 * "Get early access" on a tool's page: the dark pill, and the form it opens. The form is the install waitlist's (store, email, optional name;
 * same checks, same messages, same /api/waitlist row) in the site's own modal,
 * the one the demo-store button opens.
 */
export default function EarlyAccess({ children, ...asks }: Asks & { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  /* The modal has to sit in the site's shell, which holds the type and colour
     tokens: inside the section it would be trapped under the footer by the
     section's own stacking context. */
  const [host, setHost] = useState<Element | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className={`${t.cta} ${a.eaBtn}`}
        onClick={() => {
          setHost(btnRef.current?.closest(`.${s.root}`) ?? document.body);
          setOpen(true);
        }}
      >
        {children}
        <ArrowIcon />
      </button>
      {open && host ? createPortal(<Panel {...asks} onClose={() => setOpen(false)} />, host) : null}
    </>
  );
}

function Panel({ tool, source, store: asksStore = false, onClose }: Asks & { onClose: () => void }) {
  const ids = useId();
  const [step, setStep] = useState<"form" | "done">("form");
  const [store, setStore] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [storeError, setStoreError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDivElement>(null);
  const storeRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const doneRef = useRef<HTMLButtonElement>(null);

  useModal(dialogRef, onClose);

  useEffect(() => {
    if (step === "form") (storeRef.current ?? emailRef.current)?.focus();
    else doneRef.current?.focus();
  }, [step]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const address = email.trim();
    const target = normaliseStoreInput(asksStore ? store : (address.split("@")[1] ?? ""));

    // Both checks before either report, so two mistakes are named at once.
    const badStore = target || !asksStore ? null : "That doesn't look like a store address yet. Try yourstore.com.";
    const badEmail = EMAIL.test(address) && (target || asksStore) ? null : "That address looks incomplete. Check it and try again.";
    setStoreError(badStore);
    setEmailError(badEmail);
    if (badStore || badEmail) {
      (badStore ? storeRef : emailRef).current?.focus();
      return;
    }

    setFormError(null);
    setSending(true);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: address, store: target, name: name.trim() || undefined, source }),
      });
      if (!res.ok) {
        setSending(false);
        setFormError(
          res.status === 429
            ? "That's a few tries in a row. Give it a minute and we'll take it."
            : "We couldn't save your place just then. Try once more, or email admin@growmerce.ai and we'll add you by hand.",
        );
        return;
      }
    } catch {
      setSending(false);
      setFormError("We couldn't reach the server. Check your connection and try once more.");
      return;
    }
    setSending(false);
    setSaved(asksStore ? target : address);
    setStep("done");
  };

  return (
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={`${ids}-title`} className={`${s.modalBack} ${a.eaBack}`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={s.modal}>
        <button type="button" onClick={onClose} aria-label="Close" className={s.modalClose}>
          <CloseIcon />
        </button>
        {step === "form" ? (
          <>
            <p className={s.kicker}>{tool}</p>
            <h2 id={`${ids}-title`} className={s.modalH}>
              Get early access.
            </h2>
            <p className={s.modalP}>{asksStore ? "Tell us which store it's for." : "We'll write to you when your team can come in."}</p>
            <form onSubmit={submit} noValidate className={a.eaForm}>
              {asksStore ? <div className={s.field}>
                <label htmlFor={`${ids}-store`} className={s.label}>
                  Your store
                </label>
                <input
                  ref={storeRef}
                  id={`${ids}-store`}
                  name="store"
                  type="text"
                  inputMode="url"
                  autoComplete="url"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder="yourstore.com"
                  value={store}
                  onChange={(e) => {
                    setStore(e.target.value);
                    if (storeError) setStoreError(null);
                  }}
                  aria-invalid={storeError ? true : undefined}
                  aria-describedby={storeError ? `${ids}-store-err` : undefined}
                  className={`${s.input} ${a.eaInput} ${storeError ? s.inputBad : ""}`}
                />
                {storeError ? (
                  <p id={`${ids}-store-err`} role="alert" className={s.err}>
                    {storeError}
                  </p>
                ) : null}
              </div> : null}
              <div className={s.field}>
                <label htmlFor={`${ids}-email`} className={s.label}>
                  Your email
                </label>
                <input
                  ref={emailRef}
                  id={`${ids}-email`}
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder={asksStore ? "you@yourstore.com" : "you@yourcompany.com"}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError(null);
                  }}
                  aria-invalid={emailError ? true : undefined}
                  aria-describedby={emailError ? `${ids}-email-err` : undefined}
                  className={`${s.input} ${a.eaInput} ${emailError ? s.inputBad : ""}`}
                />
                {emailError ? (
                  <p id={`${ids}-email-err`} role="alert" className={s.err}>
                    {emailError}
                  </p>
                ) : null}
              </div>
              <div className={s.field}>
                <label htmlFor={`${ids}-name`} className={s.label}>
                  Your name <span className={a.eaOpt}>(optional)</span>
                </label>
                <input
                  id={`${ids}-name`}
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Alex"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`${s.input} ${a.eaInput}`}
                />
              </div>
              <button type="submit" disabled={sending} className={`${s.pill} ${a.eaSubmit}`}>
                {sending ? "Saving your place…" : "Save my place"}
              </button>
              {formError ? (
                <p role="alert" className={s.err}>
                  {formError}
                </p>
              ) : null}
            </form>
            <p className={a.eaFine}>
              We&apos;ll use your email to follow up about Growmerce. See our <Link href="/privacy">privacy policy</Link>.
            </p>
          </>
        ) : (
          <>
            <p className={s.kicker}>You&apos;re on the list</p>
            <h2 id={`${ids}-title`} className={s.modalH}>
              Your place is saved.
            </h2>
            <div className={s.pw}>
              <div className={a.eaSaved}>
                <p className={s.label}>Holding a spot for</p>
                <p className={s.pwVal}>{saved}</p>
              </div>
            </div>
            <button ref={doneRef} type="button" onClick={onClose} className={`${s.pill} ${a.eaSubmit}`}>
              Back to the site
            </button>
          </>
        )}
      </div>
    </div>
  );
}
