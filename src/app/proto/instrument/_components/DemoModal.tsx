"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { DEMO_STORE_ENTRANCE, DEMO_STORE_PASSWORD, requestDemoAccess } from "@/components/proto/actions";
import { useModal } from "@/components/proto/useModal";

/**
 * "See demo" anywhere in prototype B opens this: an email for the password to
 * the live demo store, then the password and the door, in one panel. Mounted
 * once in the layout; any button calls `useDemoModal().open(source)`.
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

export function DemoButton({ source, className, children = "See demo" }: { source: string; className?: string; children?: React.ReactNode }) {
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
    const res = await requestDemoAccess(email, `proto-b-${source}`);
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

  // Rendered inside the prototype's root, so it keeps its tokens; `fixed`
  // takes it out of the flow.
  return (
    <div
      ref={dialogRef}
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${ids}-title`}
      className="fixed inset-0 z-[100] grid place-items-center bg-black/70 p-4 backdrop-blur-[2px] fade"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative w-full max-w-[460px] rounded-[16px] border border-(--border) bg-(--stage-2) p-7 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)] rise">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 grid size-8 place-items-center rounded-md text-(--text-2) hover:bg-(--surface) hover:text-(--text)"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>

        <p className="label text-(--signal)">Live demo store</p>
        {step === "email" ? (
          <>
            <h2 id={`${ids}-title`} className="h3 mt-4 text-[26px]">
              Try Growsearch on a real Shopify store.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-(--text-2)">
              The demo store is password-protected. Leave your email and we&apos;ll hand you the password
              right here.
            </p>
            <form onSubmit={submit} noValidate className="mt-6">
              <label htmlFor={`${ids}-email`} className="label text-(--muted)">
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
                className="mt-2 h-12 w-full rounded-[8px] border border-(--border) bg-(--surface) px-4 text-[15px] text-(--text) outline-none placeholder:text-(--muted) focus:border-(--signal)/60"
              />
              {error ? (
                <p id={`${ids}-err`} className="mt-2 text-[13.5px] text-(--bad)">
                  {error}
                </p>
              ) : null}
              <button type="submit" disabled={sending} className="btn btn-signal mt-5 w-full disabled:opacity-60">
                {sending ? "One moment…" : "Get the password"}
              </button>
            </form>
          </>
        ) : (
          <>
            <h2 id={`${ids}-title`} className="h3 mt-4 text-[26px]">
              You&apos;re in.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-(--text-2)">
              The store asks for this password at the door. Then type anything into its search bar.
            </p>
            <div className="mt-6 flex items-center justify-between gap-3 rounded-[10px] border border-(--border) bg-(--surface) py-3 pr-3 pl-4">
              <div>
                <p className="label text-(--muted)">Password</p>
                <p className="mono mt-2 text-[22px] text-(--text)">{DEMO_STORE_PASSWORD}</p>
              </div>
              <button type="button" onClick={copy} className="btn btn-ghost h-9 px-3 text-[13px]">
                {copied ? "Copied ✓" : "Copy"}
              </button>
            </div>
            <a
              ref={goRef}
              href={DEMO_STORE_ENTRANCE}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-signal mt-5 w-full"
            >
              Open the demo store ↗
            </a>
            <p className="mt-3 text-center text-[13px] text-(--muted)">Opens in a new tab. This panel stays here.</p>
          </>
        )}
      </div>
    </div>
  );
}
