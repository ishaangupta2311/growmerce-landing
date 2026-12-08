import Link from "next/link";
import { FileText } from "lucide-react";

import { StatusChip } from "@/components/admin/apps/bits";
import { LocalTime } from "@/components/admin/overlay";
import { buttonClass, Card, EmptyState } from "@/components/admin/ui";
import { BILLING_STATE, formatMoney, formatPrice, mayCharge, planName } from "@/lib/apps/billing";
import type { AppRow, AppStore } from "@/lib/apps/types";
import { invoiceDate } from "@/lib/invoices/dates";
import { money } from "@/lib/invoices/render";
import { loadSales, type Sale } from "@/lib/invoices/sales";
import { describeSale, getInvoiceSettings, invoicesForSales } from "@/lib/invoices/store";

/**
 * A store's Payments tab: where its plan stands, and every charge Shopify
 * took from it with its invoice. Charges come straight from Shopify; the
 * invoices are this admin's own (src/lib/invoices).
 */

const DAY_MS = 24 * 60 * 60 * 1000;

/** "in 10 days", from now. */
function inDays(iso: string): string {
  const days = Math.round((Date.parse(iso) - Date.now()) / DAY_MS);
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  if (days > 1) return `in ${days} days`;
  return days === -1 ? "yesterday" : `${-days} days ago`;
}

function Tile({ label, value, children }: { label: string; value: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="min-w-0 rounded-xl border border-zinc-200 bg-white p-4 shadow-xs">
      <div className="text-[11px] font-bold tracking-wide text-zinc-500 uppercase">{label}</div>
      <div className="mt-1.5 truncate text-[22px] leading-tight font-extrabold tracking-tight text-zinc-900 tabular-nums">{value}</div>
      {children && <div className="mt-1 text-[13px] text-zinc-500">{children}</div>}
    </div>
  );
}

function sum(amounts: { amount: number; currency: string }[]): string | null {
  if (!amounts.length || amounts.some((item) => item.currency !== amounts[0].currency)) return null;
  return money(amounts.reduce((total, item) => total + item.amount, 0), amounts[0].currency);
}

export async function PaymentsPanel({ app, store, canInvoices }: { app: AppRow; store: AppStore; canInvoices: boolean }) {
  const billing = store.billing;
  const domain = store.domain.toLowerCase();
  if (!billing || store.platform !== "shopify" || !domain.endsWith(".myshopify.com")) {
    return (
      <Card>
        <EmptyState title="No payment details for this store">{app.name} doesn&rsquo;t bill this store through Shopify.</EmptyState>
      </Card>
    );
  }

  /* This store's own charges, its whole history however long the app's. Only
     read here: invoices are issued by the Invoices page and the daily job. */
  const [settings, read] = await Promise.all([getInvoiceSettings(), loadSales(app, { shop: domain })]);
  const ready = Boolean(settings.sellerName.trim());
  const failed = read.status !== "ok";
  /* Charges Shopify listed for this store that couldn't be read: the totals would be short. */
  const missing = read.status === "ok" ? read.unreadable.length : 0;
  const incomplete = failed || missing > 0;
  /* Shopify hides the store on some of the app's charges: this store's could be among them. */
  const hidden = billing.charges ? !billing.charges.complete : false;
  /* Whether this store's list can be taken as whole: not when Shopify hides stores on some charges, or the app-wide check couldn't run. */
  const partial = hidden || !billing.charges;
  const history: Sale[] = read.status === "ok" ? read.sales.filter((sale) => sale.shop?.domain === domain).reverse() : [];
  /* A credit (a negative sale, such as a plan change's refund) is listed, but is not a charge. */
  const sales = history.filter((sale) => sale.gross.amount > 0);
  const invoices = await invoicesForSales(sales.map((sale) => sale.id));
  const unknownPlan = billing.state === "unknown";
  const byTransaction = new Map(invoices.map((invoice) => [invoice.transactionId, invoice]));
  const price = formatPrice(billing);
  const state = BILLING_STATE[billing.state];
  const last = sales[0];
  const paid = sum(sales.map((sale) => sale.gross));
  const received = sales.every((sale) => sale.net !== null) ? sum(sales.map((sale) => ({ amount: sale.net!, currency: sale.gross.currency }))) : null;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Tile label="Plan" value={planName(store) ?? (billing.state === "unknown" ? "Unknown" : "No plan")}>
          <span className="inline-flex flex-wrap items-center gap-2">
            <StatusChip tone={state.tone}>{state.label}</StatusChip>
            {price}
          </span>
        </Tile>

        {billing.cancelled ? (
          <Tile label="Cancelled" value="No more charges">
            {billing.endsAt ? (
              <>
                Plan runs out <LocalTime iso={billing.endsAt} mode="date" />
              </>
            ) : (
              "Plan runs out at the end of this cycle"
            )}
          </Tile>
        ) : billing.nextChargeAt ? (
          <Tile label={billing.state === "trial" ? "First charge" : "Next charge"} value={billing.nextChargeAmount ? formatMoney(billing.nextChargeAmount) : "Amount unknown"}>
            <LocalTime iso={billing.nextChargeAt} mode="date" /> · {inDays(billing.nextChargeAt)}
          </Tile>
        ) : (
          <Tile label="Next charge" value={unknownPlan ? "Unknown" : mayCharge(billing) ? (billing.nextChargeAmount ? formatMoney(billing.nextChargeAmount) : "Unknown") : "Nothing due"}>
            {unknownPlan ? "Couldn't read the plan from Shopify" : mayCharge(billing) ? "Shopify gave no date" : "No charge is coming"}
          </Tile>
        )}

        {incomplete ? (
          <>
            <Tile label="Last charged" value="Unavailable">
              {failed ? "Couldn\u2019t read Shopify" : "Some charges couldn\u2019t be read"}
            </Tile>
            <Tile label="Charged so far" value="Unavailable">
              {failed ? "Couldn\u2019t read Shopify" : "Some charges couldn\u2019t be read"}
            </Tile>
          </>
        ) : (
          <>
            <Tile label={partial ? "Last charge found" : "Last charged"} value={last ? money(last.gross.amount, last.gross.currency) : partial ? "None found" : "Never"}>
              {last
                ? invoiceDate(last.at)
                : partial
                  ? "Some charges may not be listed"
                  : billing.state === "trial"
                    ? "Still on the free trial"
                    : "No charge yet"}
            </Tile>
            <Tile label={partial ? "Charges found" : "Charged so far"} value={paid ?? (sales.length ? "Mixed currencies" : money(0, "USD"))}>
              {sales.length} charge{sales.length === 1 ? "" : "s"}
              {partial && " found"}
              {received && <> · {received} reached you</>}
            </Tile>
          </>
        )}
      </div>

      {billing.state === "trial" && billing.trialEndsAt && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-[13px] text-amber-900">
          Free trial until <LocalTime iso={billing.trialEndsAt} mode="date" /> ({inDays(billing.trialEndsAt)}). Shopify takes the first charge then, unless the store cancels.
        </p>
      )}

      <Card
        title="Charges and invoices"
        description="Charges Shopify lists for this store, newest first, before any tax. Reached you is after Shopify's share and fees."
        actions={
          canInvoices && (
            <Link href="/admin/invoices" className="text-[13px] font-semibold whitespace-nowrap text-brand hover:underline">
              All invoices
            </Link>
          )
        }
        bodyClassName="p-0 sm:p-0"
      >
        {read.status !== "ok" ? (
          <p className="px-4 py-4 text-[13px] text-red-700 sm:px-5">Couldn&rsquo;t read the charges from Shopify. {read.reason}</p>
        ) : !history.length && !missing ? (
          <EmptyState title={partial ? "No charges found" : "No charges yet"}>
            {partial
              ? `Shopify doesn't name the store on every charge, so one of this store's may not be listed.`
              : billing.state === "trial"
                ? "The first one comes when the free trial ends."
                : "Shopify hasn't charged this store."}
          </EmptyState>
        ) : (
          <>
            {partial && (
              <p className="border-b border-zinc-100 bg-zinc-50 px-4 py-2.5 text-[13px] text-zinc-600 sm:px-5">
                Shopify doesn&rsquo;t name the store on every charge, so a few of this store&rsquo;s may not be listed here.
              </p>
            )}
            {missing > 0 && (
              <p className="border-b border-zinc-100 bg-amber-50 px-4 py-2.5 text-[13px] text-amber-900 sm:px-5">
                Shopify listed {missing} more charge{missing === 1 ? "" : "s"} for this store that couldn&rsquo;t be read (such as one with no amount), so{" "}
                {missing === 1 ? "it isn\u2019t" : "they aren\u2019t"} shown here yet.
              </p>
            )}
            {!ready && (
              <p className="border-b border-zinc-100 bg-amber-50 px-4 py-2.5 text-[13px] text-amber-900 sm:px-5">
                Invoices start once your business name is added{canInvoices ? (
                  <>
                    {" "}on the{" "}
                    <Link href="/admin/invoices" className="font-semibold underline">
                      Invoices page
                    </Link>
                  </>
                ) : null}
                .
              </p>
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase">
                  <tr className="border-b border-zinc-100">
                    <th className="px-4 py-2 font-semibold sm:px-5">Date</th>
                    <th className="px-3 py-2 font-semibold">For</th>
                    <th className="px-3 py-2 font-semibold">Invoice</th>
                    <th className="px-3 py-2 text-right font-semibold">Charged</th>
                    <th className="px-3 py-2 text-right font-semibold">Reached you</th>
                    <th className="px-4 py-2 sm:px-5">
                      <span className="sr-only">Invoice</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((sale) => {
                    const invoice = byTransaction.get(sale.id);
                    const credit = sale.gross.amount <= 0;
                    return (
                      <tr key={sale.id} className="border-b border-zinc-100 last:border-0">
                        <td className="px-4 py-3 font-semibold whitespace-nowrap text-zinc-900 sm:px-5">{invoiceDate(sale.at)}</td>
                        <td className="px-3 py-3 text-zinc-600">{invoice?.description ?? (credit ? `${app.name} credit` : describeSale(app.name, sale))}</td>
                        <td className="px-3 py-3 whitespace-nowrap tabular-nums">
                          {invoice ? (
                            <span className="font-semibold text-zinc-900">{invoice.number}</span>
                          ) : credit ? (
                            <span className="text-zinc-400">Credit, no invoice</span>
                          ) : (
                            <span className="text-zinc-400">Not issued yet</span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-right font-semibold whitespace-nowrap tabular-nums">{money(sale.gross.amount, sale.gross.currency)}</td>
                        <td className="px-3 py-3 text-right whitespace-nowrap text-zinc-600 tabular-nums">
                          {sale.net === null ? "-" : money(sale.net, sale.gross.currency)}
                        </td>
                        <td className="px-4 py-3 text-right sm:px-5">
                          {invoice && canInvoices && (
                            <a href={`/admin/invoices/pdf/${invoice.id}`} target="_blank" rel="noopener" className={buttonClass("secondary", "sm")}>
                              <FileText className="size-4" />
                              PDF
                            </a>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
