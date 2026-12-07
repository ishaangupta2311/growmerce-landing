"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { DEMO_STORE_ENTRANCE, DEMO_STORE_PASSWORD, requestDemoAccess } from "@/components/proto/actions";
import { useModal } from "@/components/proto/useModal";
import s from "../prism.module.css";
import { ArrowIcon, CloseIcon } from "./icons";

/**
 * "Demo store" anywhere in Prism opens this: an email for the password to
 * the live demo store, then the password and the door, in one glass panel.
 * Mounted once in the layout; any button calls `useDemoModal().open(source)`.
 */

type Ctx = { open: (source: string) => void };
const DemoCtx = createContext<Ctx>({ open: () => {} });
export const useDemoModal = () => useContext(DemoCtx);

export function DemoModalProvider({ children }: { children: ReactNode }) {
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

export function DemoButton({ source, className, children = "Demo store" }: { source: string; className?: string; children?: ReactNode }) {
  const { open } = useDemoModal();
  return (
    <button type="button" className={className} onClick={() => open(source)}>
      {children}
    </button>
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
    const res = await requestDemoAccess(email, `proto-prism-${source}`);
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
    <div
      ref={dialogRef}
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${ids}-title`}
      className={s.backdrop}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={s.modal}>
        <button type="button" onClick={onClose} aria-label="Close" className={s.modalClose}>
          <CloseIcon />
        </button>
        <span className={`${s.eyebrow} ${s.warm}`}>
          <i />
          Live demo store
        </span>
        {step === "email" ? (
          <>
            <h2 id={`${ids}-title`} className={`${s.display} ${s.h3}`} style={{ marginTop: 16, fontSize: 28 }}>
              Try Growsearch on a real store.
            </h2>
            <p className={s.small} style={{ marginTop: 12 }}>
              The demo store asks for a password at the door. Leave your email and it&apos;s yours.
            </p>
            <form onSubmit={submit} noValidate style={{ marginTop: 22 }}>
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
                className={`${s.field} ${error ? s.fieldErr : ""}`}
              />
              {error ? (
                <p id={`${ids}-err`} className={s.err}>
                  {error}
                </p>
              ) : null}
              <button type="submit" disabled={sending} className={`${s.pill} ${s.pillLg}`} style={{ width: "100%", marginTop: 18 }}>
                {sending ? "One moment…" : "Get the password"}
              </button>
            </form>
          </>
        ) : (
          <>
            <h2 id={`${ids}-title`} className={`${s.display} ${s.h3}`} style={{ marginTop: 16, fontSize: 28 }}>
              You&apos;re in.
            </h2>
            <p className={s.small} style={{ marginTop: 12 }}>
              Type this at the door, then search for anything.
            </p>
            <div className={s.password}>
              <div>
                <span className={s.label} style={{ marginBottom: 0 }}>
                  Password
                </span>
                <b>{DEMO_STORE_PASSWORD}</b>
              </div>
              <button type="button" onClick={copy} className={`${s.pill} ${s.pillGhost} ${s.pillSm}`}>
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <a ref={goRef} href={DEMO_STORE_ENTRANCE} target="_blank" rel="noopener noreferrer" className={`${s.pill} ${s.pillLg}`} style={{ width: "100%", marginTop: 18 }}>
              Open the demo store <ArrowIcon />
            </a>
            <p className={s.small} style={{ marginTop: 12, textAlign: "center", fontSize: 13 }}>
              Opens in a new tab.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
