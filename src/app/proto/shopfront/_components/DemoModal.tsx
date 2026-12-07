"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { DEMO_STORE_ENTRANCE, DEMO_STORE_PASSWORD, requestDemoAccess } from "@/components/proto/actions";
import { useModal } from "@/components/proto/useModal";
import { ArrowUpRight, Close } from "./icons";

/**
 * "See demo" anywhere in the prototype opens this: an email for the password
 * to the live demo store, then the password and the door. Mounted once in the
 * layout; any button calls `useDemoModal().open(source)`.
 */

type Ctx = { open: (source: string) => void };
const DemoCtx = createContext<Ctx>({ open: () => {} });
export const useDemoModal = () => useContext(DemoCtx);

export function DemoModalProvider({ children }: { children: ReactNode }) {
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

export function DemoButton({ source, className, children = "See demo" }: { source: string; className?: string; children?: ReactNode }) {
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
  useModal(dialogRef, onClose);

  useEffect(() => {
    if (step === "email") inputRef.current?.focus();
    else goRef.current?.focus();
  }, [step]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    const res = await requestDemoAccess(email, `proto-a-${source}`);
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
      className="fade fixed inset-0 z-[100] grid place-items-center bg-[rgba(20,19,17,0.45)] p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="panel rise relative w-full max-w-[460px] p-7 sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 grid size-9 place-items-center rounded-[8px] text-(--ink-3) transition-colors hover:bg-(--paper) hover:text-(--ink)"
        >
          <Close size={18} />
        </button>

        <p className="eyebrow text-(--green)">Live demo store</p>
        {step === "email" ? (
          <>
            <h2 id={`${ids}-title`} className="h3 mt-4 pr-6 text-[24px]">
              Try Growsearch on a real Shopify store.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-(--ink-2)">
              The demo store is password-protected. Leave your email and the password appears right here.
            </p>
            <form onSubmit={submit} noValidate className="mt-6">
              <label htmlFor={`${ids}-email`} className="label">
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
                className="input"
              />
              {error ? (
                <p id={`${ids}-err`} className="error">
                  {error}
                </p>
              ) : null}
              <button type="submit" disabled={sending} className="btn btn-primary mt-5 w-full">
                {sending ? "One moment…" : "Get the password"}
              </button>
            </form>
          </>
        ) : (
          <>
            <h2 id={`${ids}-title`} className="h3 mt-4 text-[24px]">
              You&apos;re in.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-(--ink-2)">
              The store asks for this at the door. Then type anything into its search bar.
            </p>
            <div className="mt-6 flex items-center justify-between gap-3 rounded-[12px] border border-(--line) bg-(--paper) py-3 pr-3 pl-4">
              <div>
                <p className="eyebrow text-(--ink-3)">Password</p>
                <p className="mono mt-2 text-[22px] text-(--ink)">{DEMO_STORE_PASSWORD}</p>
              </div>
              <button type="button" onClick={copy} className="btn btn-secondary btn-sm h-9 bg-(--surface)">
                {copied ? "Copied ✓" : "Copy"}
              </button>
            </div>
            <a ref={goRef} href={DEMO_STORE_ENTRANCE} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-5 w-full">
              Open the demo store <ArrowUpRight />
            </a>
            <p className="mt-3 text-center text-[13px] text-(--ink-3)">Opens in a new tab. This panel stays here.</p>
          </>
        )}
      </div>
    </div>
  );
}
