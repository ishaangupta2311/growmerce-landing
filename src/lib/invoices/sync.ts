import "server-only";

import { listApps } from "@/lib/apps/store";
import type { AppRow } from "@/lib/apps/types";
import { fillBuyerAddresses } from "./addresses";
import { loadSales, type Sale, type Sales, type UnreadableSale } from "./sales";
import { getInvoiceSettings, issueInvoices, readProgress, saveReadProgress } from "./store";
import type { InvoiceSettings } from "./types";

export type SyncResult = {
  settings: InvoiceSettings;
  /** False until your business name is set: no invoice is issued before then. */
  ready: boolean;
  issued: number;
  /** Each app with a Partner app id, and what reading its sales gave. */
  apps: { app: AppRow; sales: Sales }[];
  /** Sales read this time that Shopify names no shop for, which cannot be invoiced. */
  unnamed: Sale[];
  /** Sales Shopify listed that could not be read, so have no invoice. */
  unreadable: UnreadableSale[];
};

/**
 * A sale shows up on Shopify's list a little after it is taken, so reading
 * from this long before where the last complete read ended still catches any
 * that came in late.
 */
const OVERLAP_MS = 45 * 24 * 60 * 60 * 1000;

/**
 * Reads the apps' sales from Shopify and issues an invoice for each new one.
 * All apps at once, so numbers follow the charges' order whichever app took
 * them. An app is read from shortly before where its last complete read
 * ended (apps.invoice_read), or in full the first time. That mark moves only
 * once the sales read are invoiced, and never past one Shopify sent that
 * could not be read, so such a sale is read again until it can be. An app
 * whose sales cannot be read issues nothing this time and says why; the next
 * run catches up.
 */
export async function syncInvoices({ fresh = false }: { fresh?: boolean } = {}): Promise<SyncResult> {
  const [settings, apps, progress] = await Promise.all([getInvoiceSettings(), listApps(), readProgress()]);
  const billed = apps.filter((app) => app.partnerAppId && app.platforms.includes("shopify"));
  const startedAt = new Date();
  const read = await Promise.all(
    billed.map(async (app) => {
      const until = progress.get(app.partnerAppId!);
      const since = until ? new Date(until.getTime() - OVERLAP_MS) : null;
      return { app, sales: await loadSales(app, { fresh, since }) };
    }),
  );

  const all: { app: { id: string; name: string; partnerAppId: string }; sale: Sale }[] = [];
  for (const { app, sales } of read) {
    if (sales.status === "ok") for (const sale of sales.sales) all.push({ app: { id: app.id, name: app.name, partnerAppId: app.partnerAppId! }, sale });
  }
  const ready = Boolean(settings.sellerName.trim());
  const result = ready ? await issueInvoices(all) : null;
  const issued = result ?? 0;
  if (result !== null) {
    for (const { app, sales } of read) {
      if (sales.status !== "ok") continue;
      /* A sale reused from a recent read may predate `startedAt` by minutes: the overlap covers that. */
      const stuck = sales.unreadable.map(({ at }) => at);
      if (stuck.includes(null)) continue;
      const until = new Date(Math.min(startedAt.getTime(), ...stuck.map((at) => at!.getTime())));
      await saveReadProgress(app.partnerAppId!, until);
    }
  }
  /* Shopify's charges have no address for the store; its app is asked for one. */
  if (result !== null) await fillBuyerAddresses(billed);
  const unreadable = read.flatMap(({ sales }) => (sales.status === "ok" ? sales.unreadable : []));
  return { settings, ready, issued, apps: read, unnamed: all.filter(({ sale }) => !sale.shop).map(({ sale }) => sale), unreadable };
}
