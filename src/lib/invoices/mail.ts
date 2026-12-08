import "server-only";

import { emailConfig, sendEmail } from "@/lib/email/resend";
import { monthKey, monthLabel, monthRange } from "./dates";
import { loadSales } from "./sales";
import { renderPdfs } from "./pdf";
import { invoiceFileName, invoicesCsv, invoicesHtml, money } from "./render";
import { claimMailing, finishMailing, getInvoiceSettings, invoicesForMonth, issueInvoices, mailingDue } from "./store";
import { syncInvoices } from "./sync";
import { fillBuyerAddresses } from "./addresses";
import type { Invoice, InvoiceSettings } from "./types";

/**
 * A month's invoices by email: one PDF per invoice and the month as a CSV,
 * to the addresses in the invoice settings. Sent by the daily job early in
 * the month for the month before (src/app/api/cron/invoices), or by hand
 * from the Invoices page.
 */

/** Resend refuses an email over 40 MB; base64 makes files a third bigger. */
const MAX_ATTACHMENT_BYTES = 28 * 1024 * 1024;
const SEND_TIMEOUT_MS = 30_000;

export type MailOutcome =
  | { ok: true; invoices: number; recipients: string }
  | { ok: false; reason: "off" | "no_recipients" | "busy" | "not_ready" | "failed"; message: string };

function escape(text: string): string {
  return text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

function totalsLine(invoices: Invoice[]): string {
  const byCurrency = new Map<string, number>();
  for (const invoice of invoices) byCurrency.set(invoice.currency, (byCurrency.get(invoice.currency) ?? 0) + invoice.gross);
  return [...byCurrency].map(([currency, amount]) => money(amount, currency)).join(" + ");
}

const NOT_READY: MailOutcome = { ok: false, reason: "not_ready", message: "Add your business name in the invoice settings first." };
const alreadySent: MailOutcome = { ok: false, reason: "busy", message: "This month was already sent, or may have been (check the Invoices page)." };

/** Why the settings stop a send, or null. */
function checkSettings(settings: InvoiceSettings, automatic: boolean): MailOutcome | null {
  if (automatic && !settings.emailOn) return { ok: false, reason: "off", message: "The monthly email is turned off." };
  if (!settings.emailTo.length) return { ok: false, reason: "no_recipients", message: "Add an address to send invoices to." };
  if (!settings.sellerName.trim()) return NOT_READY;
  return null;
}

/**
 * Sends `month` ("2026-11"). Invoices are brought up to date with Shopify
 * first, so a charge from the month's last minutes is in.
 *
 * Once a month has ended, its email is recorded (apps.invoice_mailing) so the
 * daily job sends it only once: the job (`force: false`) sends a month never
 * sent, or one whose send was definitely refused; by hand (`force`) a month
 * may be sent again. A month not yet ended when the send starts is sent by
 * hand without being recorded, so the email after its end still goes out
 * with every charge.
 *
 * Everything slow (reading Shopify, making the PDFs) happens before the
 * month is claimed, so a claim only ever covers the hand-over to the email
 * service: one left unfinished means the email may have gone out.
 */
export async function sendMonth(month: string, { force, automatic }: { force: boolean; automatic: boolean }): Promise<MailOutcome> {
  if (!emailConfig()) return { ok: false, reason: "off", message: "Email is not set up on this site (RESEND_API_KEY and EMAIL_FROM)." };
  /* Decided before Shopify is read, so a read that began before the month ended never counts as the month's email. */
  const ended = month < monthKey(new Date());
  if (!ended && automatic) return { ok: false, reason: "failed", message: "This month hasn't ended yet." };
  if (ended && !force && !(await mailingDue(month))) return alreadySent;

  const sync = await syncInvoices({ fresh: true });
  const problem = checkSettings(sync.settings, automatic) ?? (sync.ready ? null : NOT_READY);
  if (problem) return problem;
  /* A month whose charges could not all be read would go out short. The daily job tries again tomorrow. */
  if (!sync.apps.length) return { ok: false, reason: "failed", message: "No app is set up to read its charges from Shopify, so nothing was sent." };
  const unread = sync.apps.filter(({ sales }) => sales.status !== "ok");
  if (unread.length) {
    return { ok: false, reason: "failed", message: `Couldn't read ${unread.map(({ app }) => app.name).join(", ")}'s charges from Shopify, so nothing was sent.` };
  }

  /* The month itself, read whole whatever range the sync covered: for a
     charge in it that couldn't be read, or that names no store. */
  const range = monthRange(month);
  if (!range) return { ok: false, reason: "failed", message: "Not a month." };
  const monthReads = await Promise.all(sync.apps.map(({ app }) => loadSales(app, { fresh: true, since: range.start, before: range.end })));
  const unreadMonth = monthReads.find((read) => read.status !== "ok");
  if (unreadMonth) return { ok: false, reason: "failed", message: `Couldn't read ${monthLabel(month)}'s charges from Shopify, so nothing was sent.` };
  const monthSales = monthReads.flatMap((read) => (read.status === "ok" ? read.sales : []));
  const doubtful =
    sync.unreadable.filter(({ at }) => at === null || monthKey(at) === month).length +
    monthReads.reduce((count, read) => count + (read.status === "ok" ? read.unreadable.length : 0), 0);
  if (doubtful) {
    return {
      ok: false,
      reason: "failed",
      message: `Shopify listed ${doubtful} charge${doubtful === 1 ? "" : "s"} that couldn't be read, which may be from this month, so nothing was sent.`,
    };
  }

  let invoices: Invoice[];
  let pdfs: Uint8Array[];
  try {
    /* Any charge of the month the sync's range didn't reach gets its invoice now, so none is left out. */
    await issueInvoices(
      monthReads.flatMap((read, index) => {
        const { app } = sync.apps[index];
        return read.status === "ok" ? read.sales.map((sale) => ({ app: { id: app.id, name: app.name, partnerAppId: app.partnerAppId! }, sale })) : [];
      }),
    );
    await fillBuyerAddresses(sync.apps.map(({ app }) => app));
    invoices = await invoicesForMonth(month);
    pdfs = invoices.length ? await renderPdfs(invoices.map((invoice) => invoicesHtml([invoice]))) : [];
  } catch (err) {
    return { ok: false, reason: "failed", message: err instanceof Error ? err.message : "Making the PDFs failed." };
  }
  if (pdfs.reduce((sum, pdf) => sum + pdf.byteLength, 0) > MAX_ATTACHMENT_BYTES) {
    return { ok: false, reason: "failed", message: "The invoices are too big for one email. Download them from the Invoices page." };
  }

  /* The settings as they are now, not as they were before the slow part: a change made meanwhile wins. */
  const settings = await getInvoiceSettings();
  const changed = checkSettings(settings, automatic);
  if (changed) return changed;

  if (ended && !(await claimMailing(month, force))) {
    return force ? { ok: false, reason: "busy", message: "This month's email is being sent right now." } : alreadySent;
  }
  const finish = (outcome: Parameters<typeof finishMailing>[1]) => (ended ? finishMailing(month, outcome) : Promise.resolve());

  try {
    const label = monthLabel(month);
    const attachments = [
      ...invoices.map((invoice, index) => ({
        filename: invoiceFileName(invoice),
        content: Buffer.from(pdfs[index]).toString("base64"),
        contentType: "application/pdf",
      })),
      ...(invoices.length
        ? [{ filename: `Invoices ${month}.csv`, content: Buffer.from(invoicesCsv(invoices), "utf8").toString("base64"), contentType: "text/csv" }]
        : []),
    ];

    const invoiced = new Set(invoices.map((invoice) => invoice.transactionId));
    const seen = new Set<string>();
    const nameless = monthSales.filter(
      (sale) => !sale.shop && sale.gross.amount > 0 && monthKey(sale.at) === month && !invoiced.has(sale.id) && !seen.has(sale.id) && seen.add(sale.id),
    );
    const summary = [
      invoices.length
        ? `${invoices.length} invoice${invoices.length === 1 ? "" : "s"} for ${label}, ${totalsLine(invoices)} in all.`
        : `No invoices for ${label}.`,
      nameless.length
        ? `Shopify also lists ${nameless.length} charge${nameless.length === 1 ? "" : "s"} in ${label} without naming the store (${nameless
            .map((sale) => money(sale.gross.amount, sale.gross.currency))
            .join(", ")}), so ${nameless.length === 1 ? "it has" : "they have"} no invoice.`
        : "",
    ]
      .filter(Boolean)
      .join(" ");
    const rows = invoices
      .map(
        (invoice) =>
          `<tr><td style="padding:4px 12px 4px 0">${escape(invoice.number)}</td><td style="padding:4px 12px 4px 0">${escape(invoice.storeName)}</td><td style="padding:4px 0;text-align:right">${escape(money(invoice.gross, invoice.currency))}</td></tr>`,
      )
      .join("");
    const sent = await sendEmail({
      to: settings.emailTo,
      cc: settings.emailCc,
      subject: `Invoices for ${label}`,
      html: `<p>${escape(summary)}</p>${rows ? `<table style="border-collapse:collapse;font-size:14px">${rows}</table><p>Each invoice is attached as a PDF, with the month as a spreadsheet (CSV).</p>` : ""}`,
      text: `${summary}\n\n${invoices.map((invoice) => `${invoice.number}  ${invoice.storeName}  ${money(invoice.gross, invoice.currency)}`).join("\n")}`,
      attachments,
      timeoutMs: SEND_TIMEOUT_MS,
    });
    /* No answer, or the service's own failure (5xx): the email may have gone
       out, so the daily job leaves it alone rather than risk a second copy. */
    if (!sent.ok && (sent.reason === "unreachable" || (sent.status ?? 0) >= 500)) {
      const message = "The email service didn't confirm it, so it may or may not have gone out. Check the inbox before sending again.";
      await finish({ ok: false, unsure: true, error: message }).catch(() => {});
      return { ok: false, reason: "failed", message };
    }
    if (!sent.ok) throw new Error(`The email service refused it (${sent.detail}).`);

    const recipients = [...settings.emailTo, ...settings.emailCc.map((cc) => `cc ${cc}`)].join(", ");
    /* Sent: if recording that fails, the month stays "sending", which the
       daily job never takes again, so it is not sent twice. */
    await finish({ ok: true, recipients, invoices: invoices.length }).catch(() => {});
    return { ok: true, invoices: invoices.length, recipients };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Sending failed.";
    await finish({ ok: false, error: message }).catch(() => {});
    return { ok: false, reason: "failed", message };
  }
}
