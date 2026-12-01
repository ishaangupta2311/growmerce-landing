"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { startStorePreview, storeHost } from "@/components/proto/actions";
import { useDemoModal } from "./DemoModal";

/**
 * "See it on your store": a domain and an email, then the live preview page,
 * which draws Growsearch on the visitor's own storefront.
 */
export default function TryForm() {
  const router = useRouter();
  const params = useSearchParams();
  const ids = useId();
  const { open } = useDemoModal();
  const [store, setStore] = useState(() => params.get("store") ?? "");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ store?: string; email?: string; form?: string }>({});
  const [sending, setSending] = useState(false);

  const host = storeHost(store);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    const res = await startStorePreview(store, email, "proto-a-try");
    setSending(false);
    if (!res.ok) {
      setErrors(res.field ? { [res.field]: res.error } : { form: res.error });
      return;
    }
    setErrors({});
    router.push(res.previewUrl);
  };

  return (
    <form onSubmit={submit} noValidate className="card p-7 max-md:p-5">
      <p className="eyebrow text-(--ink-3)">About twenty seconds</p>

      <div className="mt-6">
        <label htmlFor={`${ids}-store`} className="label">
          Your store&apos;s domain
        </label>
        <input
          id={`${ids}-store`}
          name="store"
          type="text"
          inputMode="url"
          autoComplete="url"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="yourstore.com"
          value={store}
          onChange={(e) => setStore(e.target.value)}
          aria-invalid={!!errors.store}
          aria-describedby={errors.store ? `${ids}-store-err` : `${ids}-store-hint`}
          className="input"
        />
        {errors.store ? (
          <p id={`${ids}-store-err`} className="error">
            {errors.store}
          </p>
        ) : (
          <p id={`${ids}-store-hint`} className="hint">
            {host ? `We'll read ${host} the way a shopper does.` : "A Shopify store, or any public storefront."}
          </p>
        )}
      </div>

      <div className="mt-5">
        <label htmlFor={`${ids}-email`} className="label">
          Work email
        </label>
        <input
          id={`${ids}-email`}
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@yourstore.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? `${ids}-email-err` : undefined}
          className="input"
        />
        {errors.email ? (
          <p id={`${ids}-email-err`} className="error">
            {errors.email}
          </p>
        ) : null}
      </div>

      {errors.form ? <p className="error mt-4">{errors.form}</p> : null}

      <button type="submit" disabled={sending} className="btn btn-primary mt-6 w-full">
        {sending ? "Opening your preview…" : "Show me my store"}
      </button>
      <p className="mt-4 text-center text-[13.5px] text-(--ink-3)">
        No install, no card. Nothing is typed into your store or submitted.{" "}
        <button type="button" className="quiet-link cursor-pointer" onClick={() => open("try")}>
          Prefer the demo store?
        </button>
      </p>
    </form>
  );
}
