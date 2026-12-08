"use server";

import { revalidatePath } from "next/cache";

import { adminAction, noteActivity } from "@/lib/blog/action-guard";
import type { ActionResult } from "@/lib/blog/types";
import { fieldErrors } from "@/lib/blog/validation";
import { MONTH_KEY, monthLabel } from "@/lib/invoices/dates";
import { sendMonth } from "@/lib/invoices/mail";
import { saveInvoiceSettings } from "@/lib/invoices/store";
import { invoiceSettingsSchema } from "@/lib/invoices/validation";
import { INVOICES } from "@/lib/team/permissions";

/** The Invoices page: your details on invoices, the monthly email, and sending a month by hand. */

export async function saveInvoiceSettingsAction(values: unknown): Promise<ActionResult> {
  return adminAction("save invoice settings", [INVOICES, "edit"], async (admin) => {
    const parsed = invoiceSettingsSchema.safeParse(values);
    if (!parsed.success) return { ok: false, error: "Some fields need attention.", fieldErrors: fieldErrors(parsed.error) };
    await saveInvoiceSettings(parsed.data, admin.email);
    await noteActivity(admin, "Changed the invoice settings");
    revalidatePath("/admin/invoices");
    return { ok: true, data: undefined, message: "Invoice settings saved." };
  });
}

export async function sendInvoicesAction(month: unknown): Promise<ActionResult> {
  return adminAction("send invoices", [INVOICES, "edit"], async (admin) => {
    if (typeof month !== "string" || !MONTH_KEY.test(month)) return { ok: false, error: "Invalid request." };
    const outcome = await sendMonth(month, { force: true, automatic: false });
    revalidatePath("/admin/invoices");
    if (!outcome.ok) return { ok: false, error: outcome.message };
    await noteActivity(admin, `Emailed the invoices for ${monthLabel(month)}`);
    return {
      ok: true,
      data: undefined,
      message: `Sent ${outcome.invoices} invoice${outcome.invoices === 1 ? "" : "s"} for ${monthLabel(month)}.`,
    };
  });
}
