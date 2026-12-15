"use client";
import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import type { Offer, Store } from "@/lib/growsearch/woocommerce";
import { checkout, connectionKey, signIn } from "./actions";
import { offerForInterval } from "./plan-selection";
import s from "./billing.module.css";

export function Submit({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={s.primary} disabled={pending}>
      {pending ? "Please wait…" : children}
    </button>
  );
}

export function Plans({ offers, signedIn }: { offers: Offer[]; signedIn: boolean }) {
  const [interval, setIntervalChoice] = useState(offers[0].interval);
  const [selected, setSelected] = useState(offers[0].name);
  const choices = offers.filter((o) => o.interval === interval);
  const offer = offerForInterval(offers, interval, selected);
  const cycle = interval === "monthly" ? "month" : "year";
  return (
    <section className={s.checkout} aria-labelledby="plans">
      <div className={s.head}>
        <div><span className={s.overline}>Plans & checkout</span><h2 id="plans">Choose a plan</h2></div>
        <div className={s.toggle} aria-label="Billing interval" role="group">
          {(["monthly", "yearly"] as const)
            .filter((i) => offers.some((o) => o.interval === i))
            .map((i) => (
              <button
                key={i}
                type="button"
                aria-pressed={interval === i}
                onClick={() => setIntervalChoice(i)}
              >
                {i === "monthly" ? "Monthly" : "Yearly"}
              </button>
            ))}
        </div>
      </div>
      <div className={s.planColumn}>
        <fieldset className={s.options} aria-label="WooCommerce plans">
          {choices.map((o) => (
            <label key={o.code}>
              <input
                type="radio"
                name="offer"
                value={o.code}
                checked={o.name === offer.name}
                onChange={() => setSelected(o.name)}
              />
              <span>
                <strong>{o.name}</strong>
                <small>{o.monthlyLimit.toLocaleString("en-US")} AI requests per month</small>
              </span>
              <span className={s.price}>
                ${o.amount / 100}
                <small>per {cycle}</small>
              </span>
            </label>
          ))}
        </fieldset>
        <p className={s.fine}>
          One store per plan. Each AI search or follow-up question uses one request. The allowance resets
          on the first of every month at 00:00 UTC. Local search stays available.
        </p>
      </div>
      <div className={s.checkoutColumn}>
        <aside className={s.summary} aria-live="polite">
          <p className={s.overline}>Order total</p>
          <div className={s.summaryLine}><strong>{offer.name}</strong><strong>${offer.amount / 100}<small> / {cycle}</small></strong></div>
          <p>{offer.monthlyLimit.toLocaleString("en-US")} AI requests per month</p>
        </aside>
        {signedIn ? (
          <form className={s.formArea} action={checkout}>
            <label className={s.field}>
              WordPress site address
              <input
                name="siteUrl"
                type="url"
                required
                maxLength={500}
                placeholder="https://yourstore.com"
                autoComplete="url"
              />
              <small>
                Use the exact HTTPS Site Address from Settings → General, including any subdirectory.
              </small>
            </label>
            <input type="hidden" name="plan" value={offer.code} />
            <p className={s.charge} aria-live="polite">
              PayPal charges <strong>USD ${offer.amount / 100}</strong> when you approve, then every{" "}
              {cycle} until you cancel. You can stop renewal here or in PayPal.
            </p>
            <Submit>Continue to PayPal →</Submit>
          </form>
        ) : (
          <form className={s.formArea} action={signIn}>
            <label className={s.field}>
              Work email
              <input
                type="email"
                autoComplete="email"
                name="email"
                maxLength={254}
                required
                placeholder="you@yourstore.com"
              />
            </label>
            <Submit>Email me a sign-in link →</Submit>
            <p className={s.fine}>
              No charge until you approve. You can select a final plan, pay with PayPal, or manage an existing store after signing in.
            </p>
          </form>
        )}
        <p className={`${s.fine} ${s.terms}`}>
          Review our <a href="/terms#woocommerce">terms</a> and{" "}
          <a href="/privacy#woocommerce">privacy policy</a> before subscribing.
        </p>
      </div>
    </section>
  );
}

export function KeyForm({ store }: { store: Store }) {
  const [state, action] = useActionState(connectionKey, {});
  const [copied, setCopied] = useState(false);
  if (state.key) {
    const key = state.key;
    return (
      <div className="ph-no-capture" data-private>
        <label className={s.field}>
          Private connection key
          <input readOnly value={key} autoComplete="off" onFocus={(e) => e.target.select()} />
        </label>
        <button
          className={s.primary}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(key);
              setCopied(true);
            } catch {
              setCopied(false);
              window.prompt("Copy your private key", key);
            }
          }}
        >
          {copied ? "Copied" : "Copy key"}
        </button>
        <p role="status">Save it now. You can only see this key once.</p>
      </div>
    );
  }
  return (
    <form action={action}>
      <input type="hidden" name="id" value={store.id} />
      <input type="hidden" name="version" value={store.version} />
      {store.issued && (
        <label>
          <input type="checkbox" name="replace" value="yes" required /> I’ve disconnected the old key in
          WordPress. Invalidate it now. I’ll reconnect in WordPress.
        </label>
      )}
      <Submit>{store.issued ? "Replace key" : "Get connection key"}</Submit>
      {state.error && <p role="alert">{state.error}</p>}
    </form>
  );
}

// The browser return can precede PayPal's verified payment notification.
// Refresh only the read-only account view, for at most a minute.
export function RefreshPayment() {
  const router = useRouter();
  useEffect(() => {
    let attempts = 0;
    const timer = window.setInterval(() => {
      router.refresh();
      if (++attempts === 12) window.clearInterval(timer);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [router]);
  return null;
}
