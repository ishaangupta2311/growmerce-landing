"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { DEMO_STORE_ENTRANCE, DEMO_STORE_PASSWORD, requestDemoAccess } from "@/components/proto/actions";
import { useModal } from "@/components/proto/useModal";
import { Cross } from "./icons";
import styles from "../daylight.module.css";

/**
 * "Demo store" anywhere in Daylight opens this: an email for the password to
 * the live demo store, then the password and the door, in one white panel.
 */

type Ctx = { open: (source: string) => void };
const DemoCtx = createContext<Ctx>({ open: () => {} });
export const useDemoModal = () => useContext(DemoCtx);

export function DemoModalProvider({ children }: { children: React.ReactNode }) {
  const [source, setSource] = useState<string | null>(null);
  const open = useCallback((s: string) => setSource(s), []);
  const close = useCallback(() => setSource(null), []);
  return (
    <DemoCtx.Provider value={{ open }}>
      {children}
      {source !== null ? <Panel source={source} onClose={close} /> : null}
    </DemoCtx.Provider>
  );
}

export function DemoButton({ source, className, children = "Demo store" }: { source: string; className?: string; children?: React.ReactNode }) {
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
    const res = await requestDemoAccess(email, `proto-daylight-${source}`);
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
      className={`${styles.scrim} ${styles.fade}`}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={styles.dialog}>
        <button type="button" onClick={onClose} aria-label="Close" className={styles.close}>
          <Cross />
        </button>
        <p className={styles.label} style={{ color: "var(--dl-rose-ink)" }}>
          Live demo store
        </p>
        {step === "email" ? (
          <>
            <h2 id={`${ids}-title`} className={styles.display} style={{ marginTop: 14, fontSize: 30 }}>
              A real Shopify store, running Growsearch.
            </h2>
            <p className={styles.lede} style={{ marginTop: 12, fontSize: 15 }}>
              It is behind a password. Leave your email and it appears here.
            </p>
            <form onSubmit={submit} noValidate style={{ marginTop: 22 }}>
              <label htmlFor={`${ids}-email`} className={styles.field}>
                <span>Work email</span>
                <input
                  ref={inputRef}
                  id={`${ids}-email`}
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={!!error || undefined}
                  aria-describedby={error ? `${ids}-err` : undefined}
                  placeholder="you@yourstore.com"
                  className={styles.input}
                />
              </label>
              {error ? (
                <p id={`${ids}-err`} className={styles.err}>
                  {error}
                </p>
              ) : null}
              <button type="submit" disabled={sending} className={styles.pill} style={{ marginTop: 18, width: "100%", opacity: sending ? 0.7 : 1 }}>
                {sending ? "One moment…" : "Get the password"}
              </button>
            </form>
          </>
        ) : (
          <>
            <h2 id={`${ids}-title`} className={styles.display} style={{ marginTop: 14, fontSize: 30 }}>
              You&apos;re in.
            </h2>
            <p className={styles.lede} style={{ marginTop: 12, fontSize: 15 }}>
              The store asks for this at the door. Then type anything into its search bar.
            </p>
            <div
              style={{
                marginTop: 22,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                padding: "12px 12px 12px 16px",
                borderRadius: 14,
                border: "1px solid var(--dl-hair)",
              }}
            >
              <div>
                <p className={styles.label}>Password</p>
                <p className={styles.num} style={{ marginTop: 8, fontSize: 24 }}>
                  {DEMO_STORE_PASSWORD}
                </p>
              </div>
              <button type="button" onClick={copy} className={styles.outline} style={{ height: 36, padding: "0 14px" }}>
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <a ref={goRef} href={DEMO_STORE_ENTRANCE} target="_blank" rel="noopener noreferrer" className={styles.pill} style={{ marginTop: 18, width: "100%" }}>
              Open the demo store
            </a>
            <p className={styles.small} style={{ marginTop: 12, textAlign: "center" }}>
              Opens in a new tab.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
