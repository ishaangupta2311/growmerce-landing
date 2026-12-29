import "server-only";
import { unstable_cache } from "next/cache";
import { refreshWithin } from "@/lib/refresh-within";
import { billing, billingEnabled, type Account, type Offer } from "./woocommerce";
import { SAMPLE_OFFERS, wooSamples } from "./woo-sample";

/**
 * Whether a WooCommerce store can buy a plan today, for the public pages.
 *
 * - `soon`: checkout is off on this deployment.
 * - `open`: the service sells plans. `offers` are its plans. Production sells
 *   through PayPal live; previews and local builds only ever reach sandbox
 *   (`billingMode()`), or show sample plans when they have no service.
 * - `unknown`: checkout is on but the service did not answer. The pages then
 *   say nothing about it and send the merchant to /woocommerce, which asks
 *   the service again on every visit.
 */
export type WooSale = { state: "open" | "soon" | "unknown"; offers: Offer[] };

/* Kept for an hour, like the pages that ask: a page is never cached for longer
   than what it reads, so a shorter time here would shorten theirs. They only
   say whether plans are on sale; the prices are on /woocommerce, below. A
   failure is not kept, so the next render asks again. */
const plans = unstable_cache(
  async () => {
    const { offers } = await billing("account", null);
    return offers;
  },
  ["woocommerce-offers"],
  { revalidate: 3600 },
);

/* What /woocommerce shows anyone signed out, prices included, so kept for five
   minutes only. Asked with no owner, and `stores` is written here rather than
   passed on: this is shared, and must never hold a merchant's stores. */
const publicAccount = unstable_cache(
  async (): Promise<Account> => {
    const { mode, offers } = await billing("account", null);
    return { mode, offers, stores: [] };
  },
  ["woocommerce-signed-out-account"],
  { revalidate: 300 },
);

/* A service waking from sleep can take the best part of a minute, longer than
   a page may take to build. */
const PATIENCE = 8000;

/* How soon a page built without an answer from the service asks again. */
const RETRY_SECONDS = 300;

async function inTime<T>(work: Promise<T>): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  try {
    return await Promise.race([
      work,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("The billing service did not answer in time")), PATIENCE);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export async function wooSale(): Promise<WooSale> {
  if (wooSamples()) return { state: "open", offers: SAMPLE_OFFERS };
  if (!billingEnabled()) return { state: "soon", offers: [] };
  try {
    const offers = await inTime(plans());
    return offers.length ? { state: "open", offers } : { state: "soon", offers: [] };
  } catch {
    await refreshWithin(RETRY_SECONDS);
    return { state: "unknown", offers: [] };
  }
}

/** The signed-out /woocommerce account: the plans and no stores. Null while
    checkout is off, or when the service does not answer, which the cached page
    asks again about within half a minute. */
export async function signedOutAccount(): Promise<Account | null> {
  if (!billingEnabled()) return null;
  try {
    return await inTime(publicAccount());
  } catch {
    await refreshWithin(30);
    return null;
  }
}
