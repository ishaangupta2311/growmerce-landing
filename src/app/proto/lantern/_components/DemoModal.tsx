"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { DEMO_STORE_ENTRANCE, DEMO_STORE_PASSWORD, requestDemoAccess } from "@/components/proto/actions";
import { useModal } from "@/components/proto/useModal";
import { CloseIcon } from "./icons";
import { Label, PillA, PillButton } from "./ui";

/**
 * "Demo store": an email for the password to the live demo store, then the
 * password and the door, in one glass panel. Mounted once in the layout;
 * any button calls `useDemoModal().open(source)`.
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
    const res = await requestDemoAccess(email, `proto-lantern-${source}`);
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
      className="ln-fade fixed inset-0 z-[100] grid place-items-center bg-[rgba(7,10,31,0.72)] p-4 backdrop-blur-[6px]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="ln-glass ln-pop relative w-full max-w-[440px] p-7">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 grid size-9 place-items-center rounded-full text-(--mist) hover:bg-white/10 hover:text-(--ice)"
        >
          <CloseIcon className="size-4" />
        </button>

        <Label dot>Demo store</Label>
        {step === "email" ? (
          <>
            <h2 id={`${ids}-title`} className="ln-h3 mt-4 pr-8">
              A real Shopify store, running Growsearch.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-(--mist)">Leave an email and the password appears here.</p>
            <form onSubmit={submit} noValidate className="mt-6">
              <label htmlFor={`${ids}-email`} className="ln-label">
                Email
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
                className="ln-field mt-2"
              />
              {error ? (
                <p id={`${ids}-err`} className="ln-error" role="alert">
                  {error}
                </p>
              ) : null}
              <PillButton type="submit" disabled={sending} className="mt-5 w-full">
                {sending ? "One moment…" : "Get the password"}
              </PillButton>
            </form>
          </>
        ) : (
          <>
            <h2 id={`${ids}-title`} className="ln-h3 mt-4">
              You&apos;re in.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-(--mist)">The store asks for this at the door. Then type anything into its search bar.</p>
            <div className="mt-6 flex items-center justify-between gap-3 rounded-[14px] border border-white/15 bg-white/5 py-3 pr-3 pl-4">
              <div>
                <Label>Password</Label>
                <p className="ln-mono mt-2 text-[22px] text-(--ice)">{DEMO_STORE_PASSWORD}</p>
              </div>
              <PillButton ghost small onClick={copy} className="h-9 px-3 text-[13px]">
                {copied ? "Copied ✓" : "Copy"}
              </PillButton>
            </div>
            <PillA ref={goRef} href={DEMO_STORE_ENTRANCE} target="_blank" rel="noopener noreferrer" className="mt-5 w-full">
              Open the demo store ↗
            </PillA>
          </>
        )}
      </div>
    </div>
  );
}
