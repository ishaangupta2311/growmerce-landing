import "server-only";
import { wooSale } from "@/lib/growsearch/woo-sale";
import { PLANS } from "@/lib/pricing-plans";
import type { PlanChoice } from "./ChoosePlan";

/**
 * Growsearch's plans as one list for both platforms: they cost the same on
 * Shopify and WooCommerce, and only what a month allows differs. Shopify's
 * allowance is the App Store listing's (lib/pricing-plans); WooCommerce's is
 * the billing service's own monthly plan of the same name, never written
 * here. When the service has no plans to sell, WooCommerce says so instead.
 */
export async function planChoices(): Promise<PlanChoice[]> {
  const sale = await wooSale();
  return PLANS.map((p) => {
    const offer = sale.offers.find((o) => o.interval === "monthly" && o.name === p.name);
    return {
      name: p.name,
      monthly: p.monthly,
      shopify: p.searches,
      woo: offer ? `${offer.monthlyLimit.toLocaleString("en-US")} AI requests a month` : null,
      wooSoon: sale.state === "soon",
    };
  });
}
