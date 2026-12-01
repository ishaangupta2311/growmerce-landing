"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useId, useRef, useState } from "react";
import { startStorePreview } from "@/components/proto/actions";

export default function TryForm() {
  const router = useRouter();
  const params = useSearchParams();
  const id = useId();
  const [store, setStore] = useState(() => params.get("store") ?? "");
  const [email, setEmail] = useState("");
  const [err, setErr] = useState<{ field?: "store" | "email"; msg: string } | null>(null);
  const [sending, setSending] = useState(false);
  const storeRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const field = "mt-2 h-12 w-full rounded-[8px] border bg-(--stage) px-4 text-[15px] text-(--text) outline-none placeholder:text-(--muted) focus:border-(--signal)/60";

  return (
    <form
      noValidate
      onSubmit={async (e) => {
        e.preventDefault();
        setSending(true);
        const r = await startStorePreview(store, email, "proto-b-try");
        if (r.ok) {
          router.push(r.previewUrl);
          return;
        }
        setSending(false);
        setErr({ field: r.field, msg: r.error });
        (r.field === "email" ? emailRef : storeRef).current?.focus();
      }}
      className="rounded-[16px] border border-(--border) bg-(--surface) p-6 sm:p-7"
    >
      <label htmlFor={`${id}-s`} className="label text-(--muted)">
        Your store
      </label>
      <input
        ref={storeRef}
        id={`${id}-s`}
        value={store}
        onChange={(e) => setStore(e.target.value)}
        placeholder="yourstore.com"
        autoComplete="url"
        aria-invalid={err?.field === "store"}
        aria-describedby={err?.field === "store" ? `${id}-s-err` : undefined}
        className={`mono ${field} ${err?.field === "store" ? "border-(--bad)" : "border-(--border)"}`}
      />
      {err?.field === "store" ? <p id={`${id}-s-err`} className="mt-2 text-[13.5px] text-(--bad)">{err.msg}</p> : null}

      <label htmlFor={`${id}-e`} className="label mt-6 block text-(--muted)">
        Your email
      </label>
      <input
        ref={emailRef}
        id={`${id}-e`}
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@yourstore.com"
        autoComplete="email"
        aria-invalid={err?.field === "email"}
        aria-describedby={err?.field === "email" ? `${id}-e-err` : undefined}
        className={`${field} ${err?.field === "email" ? "border-(--bad)" : "border-(--border)"}`}
      />
      {err?.field === "email" ? <p id={`${id}-e-err`} className="mt-2 text-[13.5px] text-(--bad)">{err.msg}</p> : null}

      <button type="submit" disabled={sending} className="btn btn-signal mt-7 h-12 w-full disabled:opacity-60">
        {sending ? "Opening your preview…" : "Show me my store"}
      </button>
      <p className="mt-3 text-[13.5px] text-(--bad)" role="alert">
        {err && !err.field ? err.msg : null}
      </p>
      <p className="mt-4 text-[13px] leading-[1.5] text-(--muted)">
        The preview opens right here. We&apos;ll use your address to follow up once, about your store. See our{" "}
        <a href="/privacy" className="link text-(--text-2)">
          privacy policy
        </a>
        .
      </p>
    </form>
  );
}
