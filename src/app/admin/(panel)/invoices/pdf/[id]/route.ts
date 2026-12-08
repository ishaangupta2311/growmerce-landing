import { notFound } from "next/navigation";

import { requireAdmin } from "@/lib/admin/session";
import { renderPdfs } from "@/lib/invoices/pdf";
import { invoiceFileName, invoicesHtml } from "@/lib/invoices/render";
import { getInvoice } from "@/lib/invoices/store";
import { allows, INVOICES } from "@/lib/team/permissions";
import { disposition } from "../../disposition";

/** Chrome starts cold on a serverless function. */
export const maxDuration = 60;

/**
 * One invoice as a PDF, shown in the browser's viewer (`?download=1` saves it instead), for whoever can see Invoices. Not for an app's
 * access alone: invoices outlive their app, and a later app could reuse its id.
 */
export async function GET(request: Request, { params }: RouteContext<"/admin/invoices/pdf/[id]">) {
  const { grant } = await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  if (!allows(grant, INVOICES)) notFound();
  const invoice = await getInvoice(id);
  if (!invoice) notFound();

  const [pdf] = await renderPdfs([invoicesHtml([invoice])]);
  return new Response(Buffer.from(pdf), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `${disposition(request)}; filename*=UTF-8''${encodeURIComponent(invoiceFileName(invoice))}`,
      "cache-control": "private, no-store",
    },
  });
}
