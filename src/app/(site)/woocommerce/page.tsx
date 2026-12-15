import Link from "next/link";
import Image from "next/image";
import plugin from "@/lib/growsearch/plugin.json";
import {
  billing,
  billingEnabled,
  serviceOrigin,
  type Store,
  type Account,
} from "@/lib/growsearch/woocommerce";
import { currentUser } from "@/lib/supabase/server";
import { serif } from "../_components/fonts";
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

function StorePanel({ store, offers }: { store: Store; offers: Account["offers"] }) {
  const { siteUrl, id, paidUntil, active, status } = store;
  const plan = offers.find((o) => o.code === store.plan);
  const date = paidUntil
    ? new Date(paidUntil).toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "UTC",
      })
    : null;
  return (
    <article className={s.storePanel}>
      <div className={s.head}>
        <div>
          <p className={s.overline}>Store</p>
          <h2>{siteUrl}</h2>
        </div>
        <span className={s.badge}>
          {active
            ? "Access active"
            : store.resume
              ? "Checkout saved"
              : date
                ? "Access ended"
                : "No paid access"}
        </span>
      </div>
      <p>
        {plan?.name ?? store.plan} · USD ${store.amount / 100} per{" "}
        {store.plan.endsWith("yearly") ? "year" : "month"} · PayPal{" "}
        {status.toLowerCase().replaceAll("_", " ")}
      </p>
      {date && (
        <p>
          Paid access {active ? "until" : "ended on"} {date} UTC
        </p>
      )}
      {store.resume ? (
        <form action={checkout}>
          <input type="hidden" name="siteUrl" value={siteUrl} />
          <input type="hidden" name="plan" value={store.plan} />
          <Submit>Resume PayPal checkout →</Submit>
        </form>
      ) : null}
      {active ? (
        <>
          <div className={s.usage}>
            <strong>
              {store.used.toLocaleString("en-US")} of {store.monthlyLimit.toLocaleString("en-US")} AI
              requests this month
            </strong>
            <meter max={store.monthlyLimit} value={store.used} aria-label="Monthly usage" />
            <small>
              {store.connected ? "WordPress connected" : "Waiting for a WordPress connection"}
            </small>
          </div>
          <details open={!store.issued}>
            <summary>Connect WordPress</summary>
            <ol>
              <li>
                <a download href={`/downloads/growsearch-${plugin.version}.zip`}>
                  Download Growsearch {plugin.version}
                </a>
                . In WordPress, go to Plugins → Add New Plugin → Upload Plugin. Install and activate the
                ZIP.
              </li>
              <li>
                Open WooCommerce → Growsearch → Settings. Use <code>{serviceOrigin()}</code> as the service URL and
                paste your key below into WordPress.
              </li>
              <li>
                Review data sharing, choose Connect Growsearch and wait for catalog sync. Enable theme
                integration or add the Growsearch block.
              </li>
            </ol>
            <KeyForm store={store} />
          </details>
        </>
      ) : null}
      {store.cancelable && (
        <details>
          <summary>Stop automatic renewal</summary>
          <form action={cancel}>
            <input type="hidden" name="id" value={id} />
            <label>
              <input type="checkbox" name="confirm" value="yes" required /> Cancel this subscription in
              PayPal. My paid term will finish as scheduled.
            </label>
            <Submit>Cancel subscription</Submit>
          </form>
        </details>
      )}
      {status === "SUSPENDED" && (
        <p>Check your payment method and subscription in PayPal to resume billing.</p>
      )}
    </article>
  );
}

export default async function WooCommerce({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { notice } = await searchParams;
  const user = billingEnabled() ? await currentUser() : null;
  const merchant = user?.email_confirmed_at && user.email && !user.is_anonymous ? user : null;
  const account = billingEnabled()
    ? await billing("account", merchant?.id ?? null).catch(() => null)
    : null;
  return (
    <div className={`${serif.variable} ${s.page}`}>
      {!merchant ? (
        <section className={s.hero} data-em-tone="ink">
          <div className={s.wrap}>
            <div className={s.heroGrid}>
              <div className={s.heroCopy}>
                <span className={s.eyebrow}>Growsearch for WooCommerce</span>
                <h1>Search that understands what shoppers mean.</h1>
                <p className={s.heroLead}>A faster way through your catalogue, built for the questions people actually type.</p>
                <div className={s.heroMeta}>
                  <span>WordPress plugin</span><span>AI search + follow-ups</span><span>One store per plan</span>
                </div>
              </div>
              <div className={s.heroVisual}>
                <div className={s.searchExample}>
                  <span className={s.searchLabel}>A shopper asks</span>
                  <p>“linen shirt for a hot afternoon, under $120”</p>
                  <div className={s.searchResult}>
                    <Image src="/img/demos/tiles/linen-shirt.webp" alt="Linen shirt product" width={340} height={340} priority />
                    <div><span>Best match</span><strong>Linen shirt · sky</strong><small>Lightweight · $98</small></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className={s.accountHero} data-em-tone="ink">
          <div className={s.wrap}>
            <div className={s.accountTop}>
              <div><span className={s.eyebrow}>Growsearch / WooCommerce</span><h1>WooCommerce.</h1><p className={s.accountLead}>Manage your store, connection, and billing.</p></div>
              <div className={s.accountIdentity}><span>{merchant.email}</span><form action={signOut}><button type="submit">Sign out</button></form></div>
            </div>
          </div>
        </section>
      )}
      <section className={s.content}>
        <div className={s.wrap}>
        {account?.mode === "sandbox" && (
          <p className={s.sandbox} role="status"><strong>Preview billing</strong><span>Test stores only. No real payments.</span></p>
        )}
        {notice === "returned" &&
          account?.stores.some(
            (store) =>
              !store.paidUntil &&
              (store.resume || store.status === "ACTIVE" || store.status === "APPROVED"),
          ) && <RefreshPayment />}
        {typeof notice === "string" && Object.hasOwn(notices, notice) && (
          <p className={s.note} role="status">
            {notices[notice]}{" "}
            <Link href="/woocommerce" prefetch={false}>
              Refresh status
            </Link>
          </p>
        )}
        {account ? (
          <>
            {merchant && !account.stores.length ? <div className={s.emptyState}><h2>Connect a WooCommerce store.</h2><p>Choose a plan below to continue to secure billing approval.</p></div> : null}
            {account.stores.map((store) => (
              <StorePanel key={store.id} store={store} offers={account.offers} />
            ))}
            {account.stores.length ? (
              <details className={s.extra}>
                <summary>Add a store or restart an expired plan</summary>
                <Plans offers={account.offers} signedIn />
              </details>
            ) : (
              <Plans offers={account.offers} signedIn={!!merchant} />
            )}
          </>
        ) : (
          <div className={s.unavailable}><div><span className={s.overline}>Checkout</span><h2>Checkout is currently unavailable.</h2><p>Existing subscribers can manage automatic payments in PayPal.</p></div><button className={s.primary} type="button" disabled>Checkout is currently unavailable</button></div>
        )}
        <p className={s.fine}>
          Requires WordPress 6.5+, PHP 7.4+ and WooCommerce 8.2+. <Link href="/help">Get help</Link>
        </p>
        </div>
      </section>
      </div>
  );
}
