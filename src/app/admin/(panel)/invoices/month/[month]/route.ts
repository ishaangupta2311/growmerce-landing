import { notFound } from "next/navigation";

import { requireAccess } from "@/lib/admin/session";
import { MONTH_KEY } from "@/lib/invoices/dates";
import { renderPdfs } from "@/lib/invoices/pdf";
import { invoicesCsv, invoicesHtml } from "@/lib/invoices/render";
import { invoicesForMonth } from "@/lib/invoices/store";
import { INVOICES } from "@/lib/team/permissions";
import { disposition } from "../../disposition";

/** Chrome starts cold, and a month can hold many pages. */
export const maxDuration = 120;

/** A month's invoices: one PDF with a page each (shown in the browser; `?download=1` saves it), or `?format=csv` for the spreadsheet. */
export async function GET(request: Request, { params }: RouteContext<"/admin/invoices/month/[month]">) {
  await requireAccess(INVOICES);
  const { month } = await params;
  if (!MONTH_KEY.test(month)) notFound();
  const invoices = await invoicesForMonth(month);
  if (!invoices.length) notFound();

  const headers = { "cache-control": "private, no-store" };
  if (new URL(request.url).searchParams.get("format") === "csv") {
    return new Response(invoicesCsv(invoices), {
      headers: { ...headers, "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="Invoices ${month}.csv"` },
    });
  }
  const [pdf] = await renderPdfs([invoicesHtml(invoices)]);
  return new Response(Buffer.from(pdf), {
    headers: { ...headers, "content-type": "application/pdf", "content-disposition": `${disposition(request)}; filename="Invoices ${month}.pdf"` },
  });
}
