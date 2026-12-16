import Link from "next/link";
import plugin from "@/lib/growsearch/plugin.json";
import {
  billing,
  billingEnabled,
  serviceOrigin,
  type Store,
  type Account,
} from "@/lib/growsearch/woocommerce";
import { SAMPLE_VIEWS, sampleAccount, wooSamples, type SampleView } from "@/lib/growsearch/woo-sample";
import { currentUser } from "@/lib/supabase/server";
import { serif } from "../_components/fonts";
import { reelHref } from "../_components/reel";
import t from "../_tools/tools.module.css";
import { cancel, checkout, signOut } from "./actions";
import { KeyForm, Plans, Submit, RefreshPayment } from "./forms";
import s from "./billing.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Growsearch for WooCommerce", robots: { index: false, follow: false } };
const notices: Record<string, string> = {
  sent: "Check your inbox for a single-use sign-in link. Open it to return here.",
  expired: "Your sign-in link or session expired. Request another link below.",
  email: "We couldn’t send that link. Check the address and try again in a minute.",
  invalid: "Check your HTTPS store address and select an available plan.",
  existing:
    "This store already has a checkout or connection. Check your stores below or contact support.",
  returned:
    "Check your store below for payment confirmation. If it’s pending, allow a minute for PayPal to notify us.",
  back: "You left PayPal. Your checkout is saved below.",
  unavailable: "Billing is temporarily unavailable. Refresh to check your store before trying again.",
  confirm: "Please confirm you want to stop renewal.",
  cancelled: "Check the PayPal status and end date for your store below.",
  cancelFailed:
    "We couldn’t confirm cancellation. Check automatic payments in PayPal before trying again.",
};

/** One store: its address, how much it searched this month, and the way to
    connect WordPress. */
function StorePanel({ store, offers }: { store: Store; offers: Account["offers"] }) {
  const { siteUrl, id, paidUntil, active, status } = store;
  const plan = offers.find((o) => o.code === store.plan);
  const date = paidUntil
    ? new Date(paidUntil).toLocaleString("en-US", { dateStyle: "medium", timeZone: "UTC" })
    : null;
  const state = active
    ? store.connected
      ? "Live"
      : "Not connected yet"
    : store.resume
      ? "Checkout saved"
      : date
        ? "Ended"
        : "Not paid";
  return (
    <li className={s.store}>
      <div className={s.storeTop}>
        <span className={s.state} data-on={(active && store.connected) || undefined}>
          {state}
        </span>
        <h2>{siteUrl.replace(/^https?:\/\//, "")}</h2>
      </div>
      {active ? (
        <div className={s.use}>
          <p>
            <b>{store.used.toLocaleString("en-US")}</b>
            <span>of {store.monthlyLimit.toLocaleString("en-US")} AI requests this month</span>
          </p>
          <meter max={store.monthlyLimit} value={store.used} aria-label="Monthly usage" />
        </div>
      ) : null}
      <p className={s.meta}>
        {plan?.name ?? store.plan} · ${(store.amount / 100).toLocaleString("en-US")} a{" "}
        {store.plan.endsWith("yearly") ? "year" : "month"}
        {date ? ` · ${active ? "paid until" : "ended"} ${date}` : ""}
        {status === "ACTIVE" ? "" : ` · PayPal ${status.toLowerCase().replaceAll("_", " ")}`}
      </p>
      {store.resume ? (
        <form action={checkout}>
          <input type="hidden" name="siteUrl" value={siteUrl} />
          <input type="hidden" name="plan" value={store.plan} />
          <Submit>Finish PayPal checkout</Submit>
        </form>
      ) : null}
      {status === "SUSPENDED" && (
        <p className={s.meta}>Check your payment method and subscription in PayPal to resume billing.</p>
      )}
      {active ? (
        <details className={s.more} open={!store.issued}>
          <summary>{store.issued ? "Connect WordPress again" : "Connect WordPress"}</summary>
          <ol className={s.steps}>
            <li>
              <span className={s.num} aria-hidden>
                1
              </span>
              <h3>Add the plugin</h3>
              <p>
                <a download href={`/downloads/growsearch-${plugin.version}.zip`}>
                  Download Growsearch {plugin.version}
                </a>
                , then upload it in WordPress → Plugins → Add New Plugin.
              </p>
            </li>
            <li>
              <span className={s.num} aria-hidden>
                2
              </span>
              <h3>Get your key</h3>
              <KeyForm store={store} />
            </li>
            <li>
              <span className={s.num} aria-hidden>
                3
              </span>
              <h3>Paste it in WordPress</h3>
              <p>
                WooCommerce → Growsearch → Settings, with <code>{serviceOrigin()}</code> as the service
                URL. Connect Growsearch, then turn on theme integration or add the Growsearch block.
              </p>
            </li>
          </ol>
        </details>
      ) : null}
      {store.cancelable && (
        <details className={s.more}>
          <summary>Stop automatic renewal</summary>
          <form className={s.stop} action={cancel}>
            <input type="hidden" name="id" value={id} />
            <label className={s.check}>
              <input type="checkbox" name="confirm" value="yes" required />
              <span>Cancel this subscription in PayPal. My paid term will finish as scheduled.</span>
            </label>
            <Submit quiet>Cancel subscription</Submit>
          </form>
        </details>
      )}
    </li>
  );
}

const SAMPLE_LABEL: Record<SampleView, string> = {
  "signed-out": "Signed out",
  new: "New account",
  stores: "Stores",
  unavailable: "Billing down",
};

export default async function WooCommerce({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; sample?: string; plan?: string }>;
}) {
  // `plan`: the plan picked on /pricing or the Growsearch page, picked here too.
  const { notice, sample: view, plan } = await searchParams;
  // A preview or local build without billing shows sample data instead.
  const sample = wooSamples() ? sampleAccount(view) : null;
  const user = !sample && billingEnabled() ? await currentUser() : null;
  const verified = user?.email_confirmed_at && user.email && !user.is_anonymous ? user : null;
  const merchant: { email: string } | null = sample
    ? sample.email
      ? { email: sample.email }
      : null
    : verified && { email: verified.email! };
  const account = sample
    ? sample.account
    : billingEnabled()
      ? await billing("account", verified?.id ?? null).catch(() => null)
      : null;
  const reachable = billingEnabled() || !!sample;
  const stores = account?.stores ?? [];
  const title = !account ? (
    reachable ? (
      <>
        Try again in a <em>minute</em>
      </>
    ) : (
      <>
        Checkout opens <em>soon</em>
      </>
    )
  ) : stores.length ? (
    <>
      Your <em>stores</em>
    </>
  ) : (
    <>
      Pick a <em>plan</em>
    </>
  );
  return (
    <div className={`${serif.variable} ${t.page} ${s.page}`} data-em-tone="bone">
      <section className={s.stage}>
        <div className={`${t.wrap} ${s.in}`}>
          <Link href={reelHref.woo} className={s.mark}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/logos/woo-bubble.svg" alt="" width={34} height={20} />
            Growsearch for WooCommerce
          </Link>
          <h1 className={`${t.h1} ${s.h}`}>{title}</h1>
          {merchant ? (
            <div className={s.who}>
              <span>{merchant.email}</span>
              {sample ? (
                <Link href="/woocommerce?sample=signed-out" prefetch={false}>
                  Sign out
                </Link>
              ) : (
                <form action={signOut}>
                  <button type="submit">Sign out</button>
                </form>
              )}
            </div>
          ) : null}
          {account?.mode === "sandbox" && !sample ? (
            <p className={s.notice} role="status">
              PayPal sandbox · test stores only, no real payments
            </p>
          ) : null}
          {notice === "returned" &&
            account?.stores.some(
              (store) =>
                !store.paidUntil &&
                (store.resume || store.status === "ACTIVE" || store.status === "APPROVED"),
            ) && <RefreshPayment />}
          {typeof notice === "string" && Object.hasOwn(notices, notice) && (
            <p className={s.notice} role="status">
              {notices[notice]}{" "}
              <Link href="/woocommerce" prefetch={false}>
                Refresh
              </Link>
            </p>
          )}
          {account ? (
            stores.length ? (
              <>
                <ul className={s.stores}>
                  {stores.map((store) => (
                    <StorePanel key={store.id} store={store} offers={account.offers} />
                  ))}
                </ul>
                <details className={`${s.more} ${s.add}`} open={!!plan}>
                  <summary>Add a store or restart a plan</summary>
                  <Plans offers={account.offers} signedIn initial={plan} />
                </details>
              </>
            ) : (
              <Plans offers={account.offers} signedIn={!!merchant} initial={plan} />
            )
          ) : reachable ? (
            <>
              <p className={s.line}>We can’t reach billing. Your plan isn’t affected.</p>
              <div className={s.ctas}>
                <Link href="/woocommerce" prefetch={false} className={t.cta}>
                  Try again
                </Link>
              </div>
            </>
          ) : (
            <>
              <p className={s.line}>Already paying? Manage it in PayPal.</p>
              <div className={s.ctas}>
                <Link href={reelHref.contact} className={t.cta}>
                  Contact us
                </Link>
                <Link href={reelHref.woo}>See what it does</Link>
              </div>
            </>
          )}
          {sample ? (
            <nav className={s.samples} aria-label="Sample views">
              <span>Preview samples, forms do nothing:</span>
              {SAMPLE_VIEWS.map((v) => (
                <Link
                  key={v}
                  href={`/woocommerce?sample=${v}`}
                  prefetch={false}
                  aria-current={v === sample.view ? "page" : undefined}
                >
                  {SAMPLE_LABEL[v]}
                </Link>
              ))}
            </nav>
          ) : null}
        </div>
      </section>
    </div>
  );
}
