"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { DEMO_STORE_ENTRANCE, DEMO_STORE_PASSWORD, requestDemoAccess } from "@/components/proto/actions";
import { useModal } from "@/components/proto/useModal";
import { CloseIcon } from "./icons";
import s from "../ember.module.css";

/**
 * "Demo store" anywhere in Ember opens this: an email for the password to the
 * live demo store, then the password and the door. Mounted once in the
 * layout; any button calls `useDemoModal().open(source)`.
 */

type Ctx = { open: (source: string) => void };
const DemoCtx = createContext<Ctx>({ open: () => {} });
export const useDemoModal = () => useContext(DemoCtx);

export function DemoModalProvider({ children }: { children: React.ReactNode }) {
  const [source, setSource] = useState<string | null>(null);
  const open = useCallback((src: string) => setSource(src), []);
  const close = useCallback(() => setSource(null), []);
  return (
    <DemoCtx.Provider value={{ open }}>
      {children}
      {source !== null ? <Panel source={source} onClose={close} /> : null}
    </DemoCtx.Provider>
  );
}

function Panel({ source, onClose }: { source: string; onClose: () => void }) {
  const ids = useId();
  const [step, setStep] = useState<"email" | "unlocked">("email");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const goRef = useRef<HTMLAnchorElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (step === "email") inputRef.current?.focus();
    else goRef.current?.focus();
  }, [step]);

  useModal(dialogRef, onClose);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    const res = await requestDemoAccess(email, `proto-ember-${source}`);
    setSending(false);
    if (!res.ok) {
      setError(res.error);
      inputRef.current?.focus();
      return;
    }
    setError(null);
    setStep("unlocked");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(DEMO_STORE_PASSWORD);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* The password is on screen; nothing to recover. */
    }
  };

  return (
    <div ref={dialogRef} data-lenis-prevent role="dialog" aria-modal="true" aria-labelledby={`${ids}-title`} className={s.modalBack} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={s.modal}>
        <button type="button" onClick={onClose} aria-label="Close" className={s.modalClose}>
          <CloseIcon />
        </button>
        <p className={s.kicker}>Demo store · Shopify</p>
        {step === "email" ? (
          <>
            <h2 id={`${ids}-title`} className={s.modalH}>
              Try it on a real store.
            </h2>
            <p className={s.modalP}>The demo store is password-protected. Leave your email and the password appears right here.</p>
            <form onSubmit={submit} noValidate style={{ display: "grid", gap: 10 }}>
              <label htmlFor={`${ids}-email`} className={s.label}>
                Work email
              </label>
              <input
                ref={inputRef}
                id={`${ids}-email`}
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!error}
                aria-describedby={error ? `${ids}-err` : undefined}
                placeholder="you@yourstore.com"
                className={`${s.input} ${error ? s.inputBad : ""}`}
              />
              {error ? (
                <p id={`${ids}-err`} className={s.err}>
                  {error}
                </p>
              ) : null}
              <button type="submit" disabled={sending} className={s.pill} style={{ justifyContent: "center", marginTop: 6 }}>
                {sending ? "One moment…" : "Get the password"}
              </button>
            </form>
          </>
        ) : (
          <>
            <h2 id={`${ids}-title`} className={s.modalH}>
              You&apos;re in.
            </h2>
            <p className={s.modalP}>The store asks for this at the door. Then type anything into its search bar.</p>
            <div className={s.pw}>
              <div>
                <p className={s.label}>Password</p>
                <p className={s.pwVal}>{DEMO_STORE_PASSWORD}</p>
              </div>
              <button type="button" onClick={copy} className={`${s.pillGlass} ${s.pillSm}`}>
                {copied ? "Copied ✓" : "Copy"}
              </button>
            </div>
            <a ref={goRef} href={DEMO_STORE_ENTRANCE} target="_blank" rel="noopener noreferrer" className={s.pill} style={{ justifyContent: "center" }}>
              Open the demo store ↗
            </a>
          </>
        )}
      </div>
    </div>
  );
}
