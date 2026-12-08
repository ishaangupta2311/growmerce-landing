import type { Metadata } from "next";
import { Suspense } from "react";
import { Eye, FileSpreadsheet, FileText, ReceiptText } from "lucide-react";

import { StatusChip } from "@/components/admin/apps/bits";
import { InvoiceSettingsForm, SendMonthButton } from "@/components/admin/invoices/InvoiceSettingsForm";
import { LocalTime } from "@/components/admin/overlay";
import { buttonClass, Card, EmptyState, PageHeader } from "@/components/admin/ui";
import { requireAccess } from "@/lib/admin/session";
import { emailConfig } from "@/lib/email/resend";
import { invoiceDate, monthKey, monthLabel } from "@/lib/invoices/dates";
import { money } from "@/lib/invoices/render";
import { getInvoiceSettings, mailings, recentInvoices } from "@/lib/invoices/store";
import { syncInvoices } from "@/lib/invoices/sync";
import type { Invoice, Mailing } from "@/lib/invoices/types";
import { allows, INVOICES } from "@/lib/team/permissions";

export const metadata: Metadata = { title: "Invoices" };

/* "Email now" prints every invoice of a month in a Server Action on this page. */
export const maxDuration = 120;

export default async function InvoicesPage() {
  const { grant } = await requireAccess(INVOICES);
  const canEdit = allows(grant, INVOICES, "edit");
  const settings = await getInvoiceSettings();

  return (
    <>
      <PageHeader
        title="Invoices"
        description="An invoice for every charge Shopify takes for your apps, dated in India's time."
      />
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Suspense fallback={<Card><p className="text-sm text-zinc-500">Checking Shopify for new charges…</p></Card>}>
          <InvoiceMonths canEdit={canEdit} />
        </Suspense>
        <InvoiceSettingsForm
          settings={settings}
          readOnly={!canEdit}
          emailReady={Boolean(emailConfig())}
          cronReady={Boolean(process.env.CRON_SECRET?.trim())}
        />
      </div>
    </>
  );
}

function totals(invoices: Invoice[]): { gross: string; net: string | null } {
  const gross = new Map<string, number>();
  const net = new Map<string, number>();
  let netKnown = true;
  for (const invoice of invoices) {
    gross.set(invoice.currency, (gross.get(invoice.currency) ?? 0) + invoice.gross);
    if (invoice.net === null) netKnown = false;
    else net.set(invoice.currency, (net.get(invoice.currency) ?? 0) + invoice.net);
  }
  const show = (sums: Map<string, number>) => [...sums].map(([currency, amount]) => money(amount, currency)).join(" + ");
  return { gross: show(gross), net: netKnown ? show(net) : null };
}

function MailingChip({ mailing, count }: { mailing: Mailing | undefined; count: number }) {
  if (!mailing) return null;
  if (mailing.status === "sent") {
    /* Shopify listed a charge of the month after its email went: the accountant hasn't seen it. */
    const added = count - (mailing.invoices ?? count);
    if (added > 0) {
      return (
        <span title="Shopify listed these charges after the month's email went. Send the month again to include them.">
          <StatusChip tone="warn">
            {added} new since emailed
          </StatusChip>
        </span>
      );
    }
    return (
      <StatusChip tone="ok">
        Emailed <LocalTime iso={mailing.sentAt} mode="date" />
      </StatusChip>
    );
  }
  if (mailing.status === "sending") return <StatusChip tone="warn">Sending…</StatusChip>;
  if (mailing.status === "unsure") {
    return (
      <span title="The email service didn't answer, so it may have gone out. Check the inbox before sending again.">
        <StatusChip tone="warn">Email unclear</StatusChip>
      </span>
    );
  }
  return (
    <span title={mailing.error ?? undefined}>
      <StatusChip tone="bad">Email failed</StatusChip>
    </span>
  );
}

async function InvoiceMonths({ canEdit }: { canEdit: boolean }) {
  const sync = await syncInvoices();
  const [invoices, sent] = await Promise.all([recentInvoices(), mailings()]);
  const sentByMonth = new Map(sent.map((mailing) => [mailing.month, mailing]));
  const byMonth = new Map<string, Invoice[]>();
  for (const invoice of invoices) {
    const key = monthKey(new Date(invoice.chargedAt));
    byMonth.set(key, [...(byMonth.get(key) ?? []), invoice]);
  }
  const problems = sync.apps.filter(({ sales }) => sales.status !== "ok");

  return (
    <div className="min-w-0 space-y-4">
      {!sync.ready && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-900">
          <strong>No invoices yet.</strong> Add your business name under <em>Your details</em>, and every charge gets an invoice
          straight away, numbered from the start of the financial year.
        </div>
      )}
      {problems.map(({ app, sales }) => (
        <div key={app.id} className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-800">
          Couldn&rsquo;t read {app.name}&rsquo;s charges from Shopify, so its newest invoices may be missing.{" "}
          {sales.status !== "ok" && sales.reason}
        </div>
      ))}
      {sync.unreadable.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-900">
          Shopify listed {sync.unreadable.length} charge{sync.unreadable.length === 1 ? "" : "s"} this admin couldn&rsquo;t read (such as one with no
          amount), so {sync.unreadable.length === 1 ? "it has" : "they have"} no invoice. A month that may include one isn&rsquo;t emailed until Shopify
          fixes it.
        </div>
      )}
      {sync.unnamed.length > 0 && (
        <p className="text-xs text-zinc-500">
          {sync.unnamed.length} charge{sync.unnamed.length === 1 ? "" : "s"} from Shopify name no store, so {sync.unnamed.length === 1 ? "it has" : "they have"} no invoice.
        </p>
      )}

      {byMonth.size === 0 ? (
        <Card>
          <EmptyState icon={<ReceiptText className="size-5" />} title={sync.ready ? "No charges yet" : "Invoices start once your details are in"}>
            {sync.ready ? "Each charge Shopify takes for your apps will show here with its invoice." : undefined}
          </EmptyState>
        </Card>
      ) : (
        [...byMonth].map(([month, list]) => {
          const sum = totals(list);
          return (
            <Card
              key={month}
              title={monthLabel(month)}
              description={
                <>
                  {list.length} invoice{list.length === 1 ? "" : "s"} · {sum.gross} charged
                  {sum.net && <> · {sum.net} reached you</>}
                </>
              }
              actions={
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <MailingChip mailing={sentByMonth.get(month)} count={list.length} />
                  <a href={`/admin/invoices/month/${month}`} target="_blank" rel="noopener" className={buttonClass("secondary", "sm")}>
                    <FileText className="size-4" />
                    PDF
                  </a>
                  <a href={`/admin/invoices/month/${month}?format=csv`} download className={buttonClass("secondary", "sm")}>
                    <FileSpreadsheet className="size-4" />
                    CSV
                  </a>
                  {canEdit && <SendMonthButton month={month} label={monthLabel(month)} unsure={sentByMonth.get(month)?.status === "unsure"} />}
                </div>
              }
              bodyClassName="p-0 sm:p-0"
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px]">
                  <thead className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase">
                    <tr className="border-b border-zinc-100">
                      <th className="px-4 py-2 font-semibold sm:px-5">Invoice</th>
                      <th className="px-3 py-2 font-semibold">Store</th>
                      <th className="px-3 py-2 text-right font-semibold">Charged</th>
                      <th className="px-4 py-2 sm:px-5">
                        <span className="sr-only">Open</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.map((invoice) => (
                      <tr key={invoice.id} className="border-b border-zinc-100 last:border-0">
                        <td className="px-4 py-2.5 whitespace-nowrap sm:px-5">
                          <a
                            href={`/admin/invoices/pdf/${invoice.id}`}
                            target="_blank"
                            rel="noopener"
                            className="font-semibold text-zinc-900 tabular-nums hover:underline"
                          >
                            {invoice.number}
                          </a>
                          <div className="text-xs text-zinc-500">{invoiceDate(invoice.chargedAt)}</div>
                        </td>
                        <td className="max-w-48 px-3 py-2.5">
                          <div className="truncate font-medium text-zinc-900">{invoice.storeName}</div>
                          <div className="truncate text-xs text-zinc-500">
                            {invoice.appName} · {invoice.shopDomain}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap tabular-nums">
                          <div className="font-medium text-zinc-900">{money(invoice.gross, invoice.currency)}</div>
                          {invoice.net !== null && (
                            <div className="text-xs text-zinc-500">{money(invoice.net, invoice.currency)} to you</div>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-right sm:px-5">
                          <a
                            href={`/admin/invoices/pdf/${invoice.id}`}
                            target="_blank"
                            rel="noopener"
                            className={buttonClass("ghost", "icon")}
                            aria-label={`Open invoice ${invoice.number}`}
                            title="Open PDF"
                          >
                            <Eye className="size-4" />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          );
        })
      )}
    </div>
  );
}
