"use client";
import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import type { Offer, Store } from "@/lib/growsearch/woocommerce";
import { checkout, connectionKey, signIn } from "./actions";
import { offerForInterval } from "./plan-selection";
import s from "./billing.module.css";

/* Where this browser keeps the plan last picked here. */
const PICK = "growsearch-woo-plan";

/* From the service's billing rules: what every plan shares. */
const FACTS = [
  "One store per plan",
  "1 AI request = 1 search or question",
  "Requests reset on the 1st of each month",
  "Regular search always stays on",
];

export function Submit({
  children,
  quiet = false,
}: {
  children: React.ReactNode;
  /** A small text button, for second actions such as stopping renewal. */
  quiet?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={quiet ? s.quiet : s.primary} disabled={pending}>
      {pending ? "Please wait…" : children}
    </button>
  );
}

/** The plans as big prices, then one field and one button. Signed out, the
    field is the email that signs in; signed in, the store that PayPal bills. */
export function Plans({ offers, signedIn, initial }: { offers: Offer[]; signedIn: boolean; initial?: string }) {
  const [interval, setIntervalChoice] = useState(offers[0].interval);
  /* `initial`: a plan's name, picked before the merchant got here. */
  const [selected, setSelected] = useState(offers.some((o) => o.name === initial) ? initial! : offers[0].name);
  /* The pick is kept in this browser, so it is still picked when the
     sign-in link brings the merchant back to /woocommerce without it. */
  useEffect(() => {
    if (initial) return;
    const [name, saved] = (localStorage.getItem(PICK) ?? "").split("|");
    const offer = offers.find((o) => o.name === name && o.interval === saved);
    if (!offer) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the browser's copy is only known after hydration
    setSelected(offer.name);
    setIntervalChoice(offer.interval);
  }, [initial, offers]);
  useEffect(() => {
    localStorage.setItem(PICK, `${selected}|${interval}`);
  }, [selected, interval]);
  const choices = offers.filter((o) => o.interval === interval);
  const offer = offerForInterval(offers, interval, selected);
  const cycle = interval === "monthly" ? "month" : "year";
  const intervals = (["monthly", "yearly"] as const).filter((i) => offers.some((o) => o.interval === i));
  return (
    <section className={s.plans} aria-label="Plans">
      {intervals.length > 1 ? (
        <div className={s.toggle} aria-label="Billing interval" role="group">
          {intervals.map((i) => (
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
      ) : null}
      <fieldset className={s.offers}>
        <legend className={s.sr}>WooCommerce plans</legend>
        {choices.map((o) => (
          <label key={o.code}>
            <input
              type="radio"
              name="offer"
              value={o.code}
              checked={o.name === offer.name}
              onChange={() => setSelected(o.name)}
            />
            <span className={s.name}>{o.name}</span>
            <span className={s.fig}>
              <sup>$</sup>
              {(o.amount / 100).toLocaleString("en-US")}
            </span>
            <span className={s.per}>a {cycle}</span>
            <span className={s.limit}>{o.monthlyLimit.toLocaleString("en-US")} AI requests a month</span>
          </label>
        ))}
      </fieldset>
      <ul className={s.facts}>
        {FACTS.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      {signedIn ? (
        <form className={s.ask} action={checkout}>
          <input type="hidden" name="plan" value={offer.code} />
          <div className={s.row}>
            <input
              name="siteUrl"
              type="url"
              required
              maxLength={500}
              placeholder="https://yourstore.com"
              autoComplete="url"
              aria-label="WordPress site address"
              aria-describedby="charge"
            />
            <Submit>Continue to PayPal</Submit>
          </div>
          <p id="charge" className={s.small} aria-live="polite">
            PayPal charges USD ${(offer.amount / 100).toLocaleString("en-US")} when you approve, then every{" "}
            {cycle} until you cancel.
          </p>
        </form>
      ) : (
        <form className={s.ask} action={signIn}>
          <div className={s.row}>
            <input
              type="email"
              autoComplete="email"
              name="email"
              maxLength={254}
              required
              placeholder="you@yourstore.com"
              aria-label="Work email"
              aria-describedby="signin"
            />
            <Submit>Email me a sign-in link</Submit>
          </div>
          <p id="signin" className={s.small}>
            No charge until you approve in PayPal. Already subscribed? Use the same email.
          </p>
        </form>
      )}
      <p className={s.legal}>
        <a href="/terms#woocommerce">Terms</a>
        <a href="/privacy#woocommerce">Privacy</a>
      </p>
    </section>
  );
}

export function KeyForm({ store }: { store: Store }) {
  const [state, action] = useActionState(connectionKey, {});
  const [copied, setCopied] = useState(false);
  if (state.key) {
    const key = state.key;
    return (
      <div className={`ph-no-capture ${s.key}`} data-private>
        <div className={s.row}>
          <input
            readOnly
            value={key}
            autoComplete="off"
            aria-label="Private connection key"
            onFocus={(e) => e.target.select()}
          />
          <button
            type="button"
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
        </div>
        <p className={s.small} role="status">
          Save it now. You can only see this key once.
        </p>
      </div>
    );
  }
  return (
    <form className={s.key} action={action}>
      <input type="hidden" name="id" value={store.id} />
      <input type="hidden" name="version" value={store.version} />
      {store.issued && (
        <label className={s.check}>
          <input type="checkbox" name="replace" value="yes" required />
          <span>I’ve disconnected the old key in WordPress. Invalidate it now.</span>
        </label>
      )}
      <Submit>{store.issued ? "Replace key" : "Get your key"}</Submit>
      {state.error && (
        <p className={s.small} role="alert">
          {state.error}
        </p>
      )}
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
