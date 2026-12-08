import { z } from "zod";

/** The invoice settings form. Client-safe, so the form and the action check the same things. */

const email = z.string().trim().toLowerCase().pipe(z.email("Not an email address."));
const emails = z.array(email).max(10, "Ten addresses at most.");

export const invoiceSettingsSchema = z
  .object({
    sellerName: z.string().trim().max(120, "120 characters at most."),
    sellerDetails: z.string().trim().max(1000, "1,000 characters at most."),
    note: z.string().trim().max(600, "600 characters at most."),
    prefix: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9]{1,5}$/, "One to five letters or numbers."),
    emailOn: z.boolean(),
    emailTo: emails,
    emailCc: emails,
  })
  .superRefine((values, ctx) => {
    if (values.emailOn && !values.emailTo.length) {
      ctx.addIssue({ code: "custom", path: ["emailTo"], message: "Add an address to send the invoices to." });
    }
    if (values.emailOn && !values.sellerName) {
      ctx.addIssue({ code: "custom", path: ["sellerName"], message: "Invoices need your business name." });
    }
  });

/** "a@x.com, b@y.com" or one per line, as typed, into a list. */
export function splitEmails(text: string): string[] {
  return text
    .split(/[\s,;]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}
