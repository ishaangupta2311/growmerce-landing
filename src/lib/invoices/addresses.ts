import "server-only";

import { ADDRESS_BATCH, fetchBillingAddresses } from "@/lib/apps/connection";
import type { AppRow } from "@/lib/apps/types";
import { saveBuyerAddress, storesWithoutAddress } from "./store";

/**
 * Asks each app for the addresses of its stores whose invoices have none
 * yet, and puts them on those invoices. Shopify's charges name the store but
 * not its address; the app the store uses can read it. A store the app could
 * not answer for this time is asked again on the next run. Never throws:
 * an invoice without an address is still an invoice.
 */
export async function fillBuyerAddresses(apps: AppRow[]): Promise<void> {
  let missing: { appId: string; shopDomain: string }[];
  try {
    missing = await storesWithoutAddress();
  } catch {
    return;
  }
  const byApp = new Map<string, string[]>();
  for (const { appId, shopDomain } of missing) byApp.set(appId, [...(byApp.get(appId) ?? []), shopDomain]);

  await Promise.all(
    [...byApp].map(async ([appId, shops]) => {
      const app = apps.find((row) => row.id === appId);
      if (!app) return;
      for (let start = 0; start < shops.length; start += ADDRESS_BATCH) {
        const answer = await fetchBillingAddresses(app, shops.slice(start, start + ADDRESS_BATCH));
        if (!answer.ok) return;
        for (const [shop, lines] of answer.data) {
          await saveBuyerAddress(appId, shop, lines ?? []).catch(() => undefined);
        }
      }
    }),
  );
}
