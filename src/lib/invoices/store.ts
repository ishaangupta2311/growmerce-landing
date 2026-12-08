import "server-only";

import type { Sql } from "postgres";
import { requireSql } from "@/lib/blog/sql";
import { transaction } from "@/lib/db";
import { fiscalYear, invoiceNumber, monthRange } from "./dates";
import type { Sale } from "./sales";
import { DEFAULT_SETTINGS, type Invoice, type InvoiceSettings, type Mailing } from "./types";

/**
 * Invoices, the database side (migrations/0017_invoices.sql). Callers have
 * already checked the admin and validated their input.
 */

type SettingsRecord = {
  seller_name: string;
  seller_details: string;
  note: string;
  prefix: string;
  email_on: boolean;
  email_to: string[];
  email_cc: string[];
};

/** Issuing and saving the settings take this lock, so an invoice is never issued with details a save has just replaced. */
const LOCK = "apps.invoice";

async function readSettings(sql: Sql): Promise<InvoiceSettings> {
  const [row] = await sql<SettingsRecord[]>`
    select seller_name, seller_details, note, prefix, email_on, email_to, email_cc
    from apps.invoice_settings where id
  `;
  if (!row) return DEFAULT_SETTINGS;
  return {
    sellerName: row.seller_name,
    sellerDetails: row.seller_details,
    note: row.note,
    prefix: row.prefix,
    emailOn: row.email_on,
    emailTo: row.email_to,
    emailCc: row.email_cc,
  };
}

export async function getInvoiceSettings(): Promise<InvoiceSettings> {
  return readSettings(requireSql());
}

/** Saves your details and email settings; see below for which invoices take the new details. */
export async function saveInvoiceSettings(values: InvoiceSettings, by: string): Promise<void> {
  await transaction(requireSql(), async (tx) => {
    await tx`select pg_advisory_xact_lock(hashtext(${LOCK}))`;
    await tx`
    insert into apps.invoice_settings (id, seller_name, seller_details, note, prefix, email_on, email_to, email_cc, updated_by, updated_at)
    values (true, ${values.sellerName}, ${values.sellerDetails}, ${values.note}, ${values.prefix}, ${values.emailOn},
            ${values.emailTo}, ${values.emailCc}, ${by}, now())
    on conflict (id) do update set
      seller_name = excluded.seller_name,
      seller_details = excluded.seller_details,
      note = excluded.note,
      prefix = excluded.prefix,
      email_on = excluded.email_on,
      email_to = excluded.email_to,
      email_cc = excluded.email_cc,
      updated_by = excluded.updated_by,
      updated_at = now()
  `;
    /* Invoices nobody has been sent yet take the new details too, so a fix
       made before the month's email reaches every invoice in it. A month
       whose email went out, or may have (sending, unsure), keeps what it was
       sent with. The numbers never change. Without a business name there is
       nothing to print, so issued invoices are left as they are. */
    if (!values.sellerName.trim()) return;
    await tx`
      update apps.invoice i set
        seller_name = ${values.sellerName.trim()},
        seller_details = ${values.sellerDetails.trim()},
        note = ${values.note.trim()}
      where not exists (
        select 1 from apps.invoice_mailing m
        where m.month = date_trunc('month', i.charged_at at time zone 'Asia/Kolkata')::date
          and (m.status <> 'failed' or m.sent_at is not null)
      )
    `;
  });
}

/** How far each Shopify app's charges have been read with nothing left out, by Partner app id (apps.invoice_read). */
export async function readProgress(): Promise<Map<string, Date>> {
  const sql = requireSql();
  const rows = await sql<{ partner_app_id: string; complete_until: Date }[]>`select partner_app_id, complete_until from apps.invoice_read`;
  return new Map(rows.map((row) => [row.partner_app_id, row.complete_until]));
}

export async function saveReadProgress(partnerAppId: string, completeUntil: Date): Promise<void> {
  const sql = requireSql();
  await sql`
    insert into apps.invoice_read (partner_app_id, complete_until) values (${partnerAppId}, ${completeUntil})
    on conflict (partner_app_id) do update set complete_until = excluded.complete_until, updated_at = now()
  `;
}

/**
 * What an invoice line says the charge was for. No dates: Shopify records a
 * charge when the store pays it, which is not always when its period began.
 */
export function describeSale(appName: string, sale: Pick<Sale, "kind" | "periodDays">): string {
  if (sale.kind === "usage") return `${appName} usage charges`;
  if (sale.kind === "one_time") return `${appName} one-time charge`;
  const plan = sale.periodDays === 365 ? "annual subscription" : sale.periodDays === 30 ? "monthly subscription" : "subscription";
  return `${appName} ${plan}`;
}

/**
 * Issues an invoice for every sale that has none yet, oldest first, each with
 * the next number in its financial year. Runs under a lock, so two runs at
 * once (two tabs, or a page and the monthly email) never hand out the same
 * number or skip one; a sale already invoiced is left as it is. Sales with
 * no shop are not invoiced. Your details are read under the same lock, so
 * each invoice carries the ones saved last. Returns how many were issued, or
 * null when none could be because your business name is not set.
 */
export async function issueInvoices(sales: { app: { id: string; name: string; partnerAppId: string }; sale: Sale }[]): Promise<number | null> {
  /* Two app rows naming the same Partner app read the same sales: each is invoiced once, under the first. */
  const seen = new Set<string>();
  const billable = sales
    .filter(({ sale }) => sale.shop && sale.gross.amount > 0 && !seen.has(sale.id) && seen.add(sale.id))
    .sort((a, b) => a.sale.at.getTime() - b.sale.at.getTime() || a.sale.id.localeCompare(b.sale.id));
  if (!billable.length) return 0;

  const sql = requireSql();
  return transaction(sql, async (tx) => {
    await tx`select pg_advisory_xact_lock(hashtext(${LOCK}))`;
    const settings = await readSettings(tx);
    if (!settings.sellerName.trim()) return null;
    const ids = billable.map(({ sale }) => sale.id);
    const known = new Set(
      (await tx<{ transaction_id: string }[]>`select transaction_id from apps.invoice where transaction_id = any(${ids})`).map(
        (row) => row.transaction_id,
      ),
    );
    const fresh = billable.filter(({ sale }) => !known.has(sale.id));
    if (!fresh.length) return 0;

    const last = new Map(
      (await tx<{ fiscal_year: string; seq: number }[]>`select fiscal_year, max(seq)::int as seq from apps.invoice group by fiscal_year`).map(
        (row) => [row.fiscal_year, row.seq],
      ),
    );
    for (const { app, sale } of fresh) {
      const fy = fiscalYear(sale.at);
      const seq = (last.get(fy) ?? 0) + 1;
      last.set(fy, seq);
      await tx`
        insert into apps.invoice (
          transaction_id, fiscal_year, seq, number, charged_at, app_id, app_name, partner_app_id, shop_domain, store_name,
          kind, description, currency, gross, net, seller_name, seller_details, note
        ) values (
          ${sale.id}, ${fy}, ${seq}, ${invoiceNumber(settings.prefix, fy, seq)}, ${sale.at}, ${app.id}, ${app.name}, ${app.partnerAppId},
          ${sale.shop!.domain}, ${sale.shop!.name}, ${sale.kind}, ${describeSale(app.name, sale)}, ${sale.gross.currency},
          ${sale.gross.amount}, ${sale.net}, ${settings.sellerName.trim()}, ${settings.sellerDetails.trim()}, ${settings.note.trim()}
        )
      `;
    }
    return fresh.length;
  });
}

type InvoiceRecord = {
  id: string;
  number: string;
  transaction_id: string;
  charged_at: Date;
  app_id: string;
  app_name: string;
  shop_domain: string;
  store_name: string;
  kind: Invoice["kind"];
  description: string;
  currency: string;
  gross: string;
  net: string | null;
  seller_name: string;
  seller_details: string;
  note: string;
  buyer_address: string[] | null;
};

function toInvoice(row: InvoiceRecord): Invoice {
  return {
    id: Number(row.id),
    number: row.number,
    transactionId: row.transaction_id,
    chargedAt: row.charged_at.toISOString(),
    appId: row.app_id,
    appName: row.app_name,
    shopDomain: row.shop_domain,
    storeName: row.store_name,
    kind: row.kind,
    description: row.description,
    currency: row.currency,
    gross: Number(row.gross),
    net: row.net === null ? null : Number(row.net),
    sellerName: row.seller_name,
    sellerDetails: row.seller_details,
    note: row.note,
    buyerAddress: row.buyer_address,
  };
}

const COLUMNS = `id, number, transaction_id, charged_at, app_id, app_name, shop_domain, store_name, kind, description,
  currency, gross, net, seller_name, seller_details, note, buyer_address`;

/** Each app's stores with an invoice whose address is not known yet. */
export async function storesWithoutAddress(): Promise<{ appId: string; shopDomain: string }[]> {
  const sql = requireSql();
  const rows = await sql<{ app_id: string; shop_domain: string }[]>`
    select distinct app_id, shop_domain from apps.invoice where buyer_address is null order by app_id, shop_domain
  `;
  return rows.map((row) => ({ appId: row.app_id, shopDomain: row.shop_domain }));
}

/**
 * Puts a store's address on its invoices that have none yet; one that has an
 * address keeps it. An empty list means the app has none, so it is not asked again.
 */
export async function saveBuyerAddress(appId: string, shopDomain: string, lines: string[]): Promise<void> {
  const sql = requireSql();
  await sql`
    update apps.invoice set buyer_address = ${lines}::text[]
    where app_id = ${appId} and shop_domain = ${shopDomain} and buyer_address is null
  `;
}

/** One month's invoices, in number order. Empty for a malformed month. */
export async function invoicesForMonth(month: string): Promise<Invoice[]> {
  const range = monthRange(month);
  if (!range) return [];
  const sql = requireSql();
  const rows = await sql<InvoiceRecord[]>`
    select ${sql.unsafe(COLUMNS)} from apps.invoice
    where charged_at >= ${range.start} and charged_at < ${range.end}
    order by fiscal_year, seq
  `;
  return rows.map(toInvoice);
}

/** The invoices for these Shopify charges, whichever app issued them. */
export async function invoicesForSales(transactionIds: string[]): Promise<Invoice[]> {
  if (!transactionIds.length) return [];
  const sql = requireSql();
  const rows = await sql<InvoiceRecord[]>`
    select ${sql.unsafe(COLUMNS)} from apps.invoice where transaction_id = any(${transactionIds})
  `;
  return rows.map(toInvoice);
}

export async function getInvoice(id: number): Promise<Invoice | null> {
  const sql = requireSql();
  const [row] = await sql<InvoiceRecord[]>`select ${sql.unsafe(COLUMNS)} from apps.invoice where id = ${id}`;
  return row ? toInvoice(row) : null;
}

/** The latest invoices, newest first: the Invoices page groups them by month. */
export async function recentInvoices(limit = 2000): Promise<Invoice[]> {
  const sql = requireSql();
  const rows = await sql<InvoiceRecord[]>`
    select ${sql.unsafe(COLUMNS)} from apps.invoice order by charged_at desc, seq desc limit ${limit}
  `;
  return rows.map(toInvoice);
}

/** A send still marked "sending" after this long died part way: it may or may not have gone out. */
const STALE_SENDING = "15 minutes";

type MailingRecord = {
  month: Date;
  status: Mailing["status"];
  attempted_at: Date;
  sent_at: Date | null;
  recipients: string | null;
  invoices: number | null;
  error: string | null;
};

function toMailing(row: MailingRecord): Mailing {
  const month = row.month;
  return {
    month: `${month.getUTCFullYear()}-${String(month.getUTCMonth() + 1).padStart(2, "0")}`,
    status: row.status,
    attemptedAt: row.attempted_at.toISOString(),
    sentAt: row.sent_at?.toISOString() ?? null,
    recipients: row.recipients,
    invoices: row.invoices,
    error: row.error,
  };
}

/** The months' emails, newest first. */
export async function mailings(limit = 24): Promise<Mailing[]> {
  const sql = requireSql();
  const rows = await sql<MailingRecord[]>`
    select month,
           case when status = 'sending' and attempted_at < now() - ${STALE_SENDING}::interval then 'unsure' else status end as status,
           attempted_at, sent_at, recipients, invoices, error
    from apps.invoice_mailing order by month desc limit ${limit}
  `;
  return rows.map(toMailing);
}

/** Whether the daily job still owes an ended month's email: never tried, or definitely refused and never sent. */
export async function mailingDue(month: string): Promise<boolean> {
  const sql = requireSql();
  const [row] = await sql<{ status: string; sent_at: Date | null }[]>`
    select status, sent_at from apps.invoice_mailing where month = ${`${month}-01`}
  `;
  return !row || (row.status === "failed" && row.sent_at === null);
}

/**
 * Claims an ended month's email before it is sent. The daily job only claims
 * a month never sent or one whose send was definitely refused (and that was
 * never sent before, by the job or by hand); a send that
 * may have gone out (unsure, or a "sending" that never finished) is left for
 * a person. By hand (`force`) any month may be sent again, but never one
 * being sent right now. False when the claim is refused.
 */
export async function claimMailing(month: string, force: boolean): Promise<boolean> {
  const sql = requireSql();
  const day = `${month}-01`;
  const rows = await sql`
    insert into apps.invoice_mailing (month, status, attempted_at)
    values (${day}, 'sending', now())
    on conflict (month) do update set status = 'sending', attempted_at = now(), error = null
      where (apps.invoice_mailing.status = 'failed' and (${force} or apps.invoice_mailing.sent_at is null))
         or (${force} and apps.invoice_mailing.status in ('sent', 'unsure'))
         or (${force} and apps.invoice_mailing.status = 'sending' and apps.invoice_mailing.attempted_at < now() - ${STALE_SENDING}::interval)
    returning month
  `;
  return rows.length > 0;
}

export async function finishMailing(
  month: string,
  outcome: { ok: true; recipients: string; invoices: number } | { ok: false; unsure?: boolean; error: string },
): Promise<void> {
  const sql = requireSql();
  const day = `${month}-01`;
  if (outcome.ok) {
    await sql`
      update apps.invoice_mailing
         set status = 'sent', sent_at = now(), recipients = ${outcome.recipients}, invoices = ${outcome.invoices}, error = null
       where month = ${day}
    `;
  } else {
    /* A resend that failed leaves a month that was already sent as sent. */
    const status = outcome.unsure ? "unsure" : "failed";
    await sql`
      update apps.invoice_mailing
         set status = case when sent_at is not null then 'sent' else ${status} end, error = ${outcome.error.slice(0, 300)}
       where month = ${day}
    `;
  }
}
