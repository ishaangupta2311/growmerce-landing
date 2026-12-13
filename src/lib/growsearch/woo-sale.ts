import "server-only";
import { unstable_cache } from "next/cache";
import { billing, billingEnabled, type Offer } from "./woocommerce";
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

/* Prices are never written on this site: they are the service's, kept for five
   minutes. A failure is not kept, so the next render asks again. */
const plans = unstable_cache(
  async () => {
    const { offers } = await billing("account", null);
    return offers;
  },
  ["woocommerce-offers"],
  { revalidate: 300 },
);

/* A service waking from sleep can take the best part of a minute, longer than
   a page may take to build. */
const PATIENCE = 8000;

export async function wooSale(): Promise<WooSale> {
  if (wooSamples()) return { state: "open", offers: SAMPLE_OFFERS };
  if (!billingEnabled()) return { state: "soon", offers: [] };
  let timer: NodeJS.Timeout | undefined;
  try {
    const offers = await Promise.race([
      plans(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("The billing service did not answer in time")), PATIENCE);
      }),
    ]);
    return offers.length ? { state: "open", offers } : { state: "soon", offers: [] };
  } catch {
    return { state: "unknown", offers: [] };
  } finally {
    clearTimeout(timer);
  }
}
