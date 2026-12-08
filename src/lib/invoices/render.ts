import "server-only";

import { invoiceDate } from "./dates";
import { INTER_FONT_FACES } from "./font";
import type { Invoice } from "./types";

/**
 * Invoices as an HTML document for Chrome to print to PDF, one A4 page each,
 * and a month's invoices as CSV. Everything on an invoice comes from its own
 * row, copied when it was issued.
 */

function escape(text: string): string {
  return text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

/** "USD 49.00": the currency code spelled out, as records want it. */
export function money(amount: number, currency: string): string {
  return `${currency} ${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Shopify's number for the charge, the last part of its id. */
export function shopifyReference(transactionId: string): string {
  return transactionId.split("/").pop() ?? transactionId;
}

function lines(text: string): string {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<div>${escape(line)}</div>`)
    .join("");
}

function page(invoice: Invoice): string {
  const total = money(invoice.gross, invoice.currency);
  return `
<section class="invoice">
  <header>
    <div class="from">
      <div class="seller">${escape(invoice.sellerName)}</div>
      <div class="details">${lines(invoice.sellerDetails)}</div>
    </div>
    <div class="meta">
      <div class="title">Invoice</div>
      <table>
        <tr><th>Invoice no.</th><td>${escape(invoice.number)}</td></tr>
        <tr><th>Date</th><td>${escape(invoiceDate(invoice.chargedAt))}</td></tr>
        <tr><th>Status</th><td><span class="paid">Paid</span></td></tr>
      </table>
    </div>
  </header>

  <div class="parties">
    <div>
      <div class="label">Billed to</div>
      <div class="strong">${escape(invoice.storeName)}</div>
      ${(invoice.buyerAddress ?? []).map((line) => `<div>${escape(line)}</div>`).join("")}
      <div>${escape(invoice.shopDomain)}</div>
    </div>
    <div>
      <div class="label">Paid through</div>
      <div class="strong">Shopify app billing</div>
      <div>Shopify charge ref. ${escape(shopifyReference(invoice.transactionId))}</div>
    </div>
  </div>

  <table class="items">
    <thead><tr><th>Description</th><th class="num">Qty</th><th class="num">Amount</th></tr></thead>
    <tbody><tr><td>${escape(invoice.description)}</td><td class="num">1</td><td class="num">${escape(total)}</td></tr></tbody>
  </table>

  <table class="totals">
    <tr><th>Subtotal</th><td>${escape(total)}</td></tr>
    <tr class="grand"><th>Total</th><td>${escape(total)}</td></tr>
  </table>

  ${invoice.note ? `<div class="note">${lines(invoice.note)}</div>` : ""}
  <footer>Amounts in ${escape(invoice.currency)}, before any tax Shopify adds on its own bill to the store. Paid through Shopify&rsquo;s app billing for ${escape(invoice.appName)}.</footer>
</section>`;
}

const STYLE = `
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { font-family: "Inter", "Helvetica Neue", Arial, "Noto Sans", sans-serif; color: #18181b; font-size: 12.5px; line-height: 1.5; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.invoice { width: 210mm; height: 297mm; padding: 18mm 18mm 16mm; position: relative; page-break-after: always; break-after: page; }
.invoice:last-child { page-break-after: auto; break-after: auto; }
.invoice::before { content: ""; position: absolute; inset: 0 0 auto 0; height: 6px; background: #ff5a1f; }
header { display: flex; justify-content: space-between; gap: 24px; padding-bottom: 22px; border-bottom: 1px solid #e4e4e7; }
.seller { font-size: 20px; font-weight: 800; letter-spacing: -0.01em; }
.details { margin-top: 6px; color: #52525b; }
.meta { text-align: right; }
.title { font-size: 28px; font-weight: 800; letter-spacing: -0.02em; color: #ff5a1f; text-transform: uppercase; }
.meta table { margin-top: 8px; margin-left: auto; border-collapse: collapse; }
.meta th { text-align: right; font-weight: 500; color: #71717a; padding: 2px 12px 2px 0; }
.meta td { text-align: right; font-weight: 700; padding: 2px 0; }
.paid { display: inline-block; padding: 1px 8px; border-radius: 999px; background: #ecfdf5; color: #047857; font-size: 11px; }
.parties { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; padding: 22px 0; }
.label { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #a1a1aa; margin-bottom: 4px; }
.strong { font-weight: 700; font-size: 14px; }
.items { width: 100%; border-collapse: collapse; margin-top: 6px; }
.items th { text-align: left; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.06em; color: #71717a; background: #fafafa; padding: 9px 12px; border-top: 1px solid #e4e4e7; border-bottom: 1px solid #e4e4e7; }
.items td { padding: 14px 12px; border-bottom: 1px solid #f4f4f5; vertical-align: top; }
.num { text-align: right !important; white-space: nowrap; }
.totals { margin: 18px 0 0 auto; border-collapse: collapse; min-width: 260px; }
.totals th { text-align: left; font-weight: 500; color: #52525b; padding: 6px 12px; }
.totals td { text-align: right; font-weight: 600; padding: 6px 12px; white-space: nowrap; }
.totals .grand th, .totals .grand td { font-size: 15px; font-weight: 800; color: #18181b; border-top: 2px solid #18181b; padding-top: 10px; }
.note { margin-top: 36px; padding: 12px 14px; border-radius: 8px; background: #fafafa; color: #3f3f46; }
footer { position: absolute; left: 18mm; right: 18mm; bottom: 14mm; padding-top: 10px; border-top: 1px solid #e4e4e7; color: #a1a1aa; font-size: 10.5px; }
`;

/** One document, one page per invoice. */
export function invoicesHtml(invoices: Invoice[]): string {
  return `<!doctype html><html><head><meta charset="utf-8"><title>Invoices</title>
<style>${INTER_FONT_FACES}${STYLE}</style></head><body>${invoices.map(page).join("")}</body></html>`;
}

/** "GM-26-27-0001 Kratomade.pdf": safe on every file system. */
export function invoiceFileName(invoice: Pick<Invoice, "number" | "storeName">): string {
  const store = invoice.storeName.replace(/[^\p{L}\p{N} ._-]+/gu, "").trim();
  const short = Array.from(store).slice(0, 60).join("").trim();
  return `${invoice.number.replace(/\//g, "-")}${short ? ` ${short}` : ""}.pdf`;
}

function cell(value: string | number | null): string {
  if (value === null) return "";
  const text = String(value);
  /* Quoted always; a leading = + - @ is defused so a spreadsheet never runs it as a formula. */
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

/** A month's invoices as CSV, one row each, for the accountant. */
export function invoicesCsv(invoices: Invoice[]): string {
  const header = ["Invoice no.", "Date", "Store", "Shopify store", "Store address", "App", "Description", "Currency", "Amount (before tax)", "Shopify's cut", "You received", "Shopify charge ref."];
  const rows = invoices.map((invoice) => [
    invoice.number,
    invoiceDate(invoice.chargedAt),
    invoice.storeName,
    invoice.shopDomain,
    (invoice.buyerAddress ?? []).join(", "),
    invoice.appName,
    invoice.description,
    invoice.currency,
    invoice.gross.toFixed(2),
    invoice.net === null ? null : (invoice.gross - invoice.net).toFixed(2),
    invoice.net === null ? null : invoice.net.toFixed(2),
    shopifyReference(invoice.transactionId),
  ]);
  return `﻿${[header, ...rows].map((row) => row.map(cell).join(",")).join("\r\n")}\r\n`;
}
