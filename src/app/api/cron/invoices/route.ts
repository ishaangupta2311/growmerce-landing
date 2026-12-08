import { timingSafeEqual } from "node:crypto";

import { istDay, previousMonthKey } from "@/lib/invoices/dates";
import { sendMonth } from "@/lib/invoices/mail";
import { syncInvoices } from "@/lib/invoices/sync";

/**
 * The daily invoice job. Vercel calls this every morning (vercel.json,
 * 03:30 UTC = 9:00 in India) with `Authorization: Bearer $CRON_SECRET`.
 * Every day it issues invoices for new charges. From the 3rd of a month (so
 * Shopify has listed the last day's charges) to the 9th, it also sends the month before, once: a day when Shopify or the email
 * service is down is tried again the next morning.
 */

export const maxDuration = 300;

/** The days of a month when last month's email is due: not before the 3rd, so a charge Shopify lists a day late is in. */
const SEND_FROM_DAY = 3;
const SEND_UNTIL_DAY = 9;

function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function GET(request: Request) {
  if (!authorized(request)) return Response.json({ error: "unauthorized" }, { status: 401 });

  const now = Date.now();
  /* New charges get their invoices every day, the email or not. */
  const sync = await syncInvoices({ fresh: true });
  const unread = sync.apps.filter(({ sales }) => sales.status !== "ok").map(({ app }) => app.name);
  if (unread.length) console.error(`[invoices] couldn't read charges for ${unread.join(", ").slice(0, 200)}`);
  const { day } = istDay(now);
  if (day < SEND_FROM_DAY || day > SEND_UNTIL_DAY) return Response.json({ issued: sync.issued, unread: unread.length });

  const month = previousMonthKey(now);
  const outcome = await sendMonth(month, { force: false, automatic: true });
  if (outcome.ok) return Response.json({ month, issued: sync.issued, sent: outcome.invoices });
  /* Off, already sent or not set up: nothing to retry. A failure is logged, and tomorrow's run tries again. */
  if (outcome.reason === "failed") console.error(`[invoices] ${month} not sent: ${outcome.message.slice(0, 200)}`);
  return Response.json({ month, skipped: outcome.reason }, { status: outcome.reason === "failed" ? 500 : 200 });
}
