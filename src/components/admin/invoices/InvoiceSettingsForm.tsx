"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { LoaderCircle, Send } from "lucide-react";

import { saveInvoiceSettingsAction, sendInvoicesAction } from "@/app/admin/_actions/invoices";
import { ConfirmDialog, useToast } from "@/components/admin/overlay";
import { Button, Card, Field, Input, Textarea } from "@/components/admin/ui";
import { clsx } from "@/lib/clsx";
import type { InvoiceSettings } from "@/lib/invoices/types";
import { splitEmails } from "@/lib/invoices/validation";

/**
 * Your details as printed on invoices, and the monthly email. `readOnly`
 * for a role that can see Invoices but not change them.
 */
export function InvoiceSettingsForm({
  settings,
  readOnly,
  emailReady,
  cronReady,
}: {
  settings: InvoiceSettings;
  readOnly: boolean;
  /** Whether this site can send email at all (RESEND_API_KEY and EMAIL_FROM). */
  emailReady: boolean;
  /** Whether the daily job can run (CRON_SECRET). */
  cronReady: boolean;
}) {
  const router = useRouter();
  const notify = useToast();
  const [sellerName, setSellerName] = useState(settings.sellerName);
  const [sellerDetails, setSellerDetails] = useState(settings.sellerDetails);
  const [note, setNote] = useState(settings.note);
  const [prefix, setPrefix] = useState(settings.prefix);
  const [emailOn, setEmailOn] = useState(settings.emailOn);
  const [emailTo, setEmailTo] = useState(settings.emailTo.join(", "));
  const [emailCc, setEmailCc] = useState(settings.emailCc.join(", "));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();

  const fieldError = (key: string) => errors[key] ?? Object.entries(errors).find(([path]) => path.startsWith(`${key}.`))?.[1];

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (readOnly) return;
        startTransition(async () => {
          const result = await saveInvoiceSettingsAction({
            sellerName,
            sellerDetails,
            note,
            prefix,
            emailOn,
            emailTo: splitEmails(emailTo),
            emailCc: splitEmails(emailCc),
          });
          if (!result.ok) {
            setErrors(result.fieldErrors ?? {});
            notify(result.error, "error");
            return;
          }
          setErrors({});
          notify(result.message ?? "Saved.");
          router.refresh();
        });
      }}
    >
      <fieldset disabled={readOnly} className="min-w-0 space-y-5">
        <Card title="Your details" description="Printed at the top of each invoice. Saving updates every invoice not emailed yet; a month already emailed keeps what it was sent with.">
          <div className="space-y-4">
            <Field label="Business name" htmlFor="inv-name" error={fieldError("sellerName")}>
              <Input id="inv-name" value={sellerName} maxLength={120} onChange={(event) => setSellerName(event.target.value)} placeholder="Growmerce Technologies Pvt Ltd" />
            </Field>
            <Field label="Address and tax details" htmlFor="inv-details" error={fieldError("sellerDetails")} hint="One per line: address, GSTIN, email.">
              <Textarea id="inv-details" rows={5} value={sellerDetails} maxLength={1000} onChange={(event) => setSellerDetails(event.target.value)} />
            </Field>
            <Field label="Note at the bottom (optional)" htmlFor="inv-note" error={fieldError("note")} hint="Such as a line your accountant asks for about tax.">
              <Textarea id="inv-note" rows={3} value={note} maxLength={600} onChange={(event) => setNote(event.target.value)} />
            </Field>
            <Field
              label="Invoice number prefix"
              htmlFor="inv-prefix"
              error={fieldError("prefix")}
              hint={
                <>
                  Numbers look like <span className="font-mono">{(prefix || "GM").toUpperCase()}/26-27/0001</span> and count up through each financial year.
                </>
              }
            >
              <Input id="inv-prefix" value={prefix} maxLength={5} onChange={(event) => setPrefix(event.target.value.toUpperCase())} className="w-28 font-mono" />
            </Field>
          </div>
        </Card>

        <Card title="Monthly email" description="Last month's invoices, one PDF each plus a spreadsheet, sent on the 3rd at 9 am India time, once Shopify has listed the month's last charges.">
          <div className="space-y-4">
            <button
              type="button"
              role="switch"
              aria-checked={emailOn}
              onClick={() => setEmailOn((on) => !on)}
              className="flex w-full items-center justify-between gap-3 rounded-lg border border-zinc-200 px-3 py-2.5 text-left text-sm font-semibold text-zinc-800 hover:bg-zinc-50 disabled:pointer-events-none"
            >
              Send invoices every month
              <span aria-hidden className={clsx("relative h-5 w-9 rounded-full transition-colors", emailOn ? "bg-brand" : "bg-zinc-300")}>
                <span className={clsx("absolute top-0.5 size-4 rounded-full bg-white shadow transition-[left]", emailOn ? "left-[18px]" : "left-0.5")} />
              </span>
            </button>
            <Field label="Send to" htmlFor="inv-to" error={fieldError("emailTo")} hint="Separate addresses with commas.">
              <Input id="inv-to" type="text" inputMode="email" value={emailTo} onChange={(event) => setEmailTo(event.target.value)} placeholder="accounts@example.com" />
            </Field>
            <Field label="CC (optional)" htmlFor="inv-cc" error={fieldError("emailCc")} hint="Separate addresses with commas.">
              <Input id="inv-cc" type="text" inputMode="email" value={emailCc} onChange={(event) => setEmailCc(event.target.value)} placeholder="ca@example.com" />
            </Field>
            {(!emailReady || !cronReady) && (
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">
                {!emailReady && <>This site can&rsquo;t send email yet: set RESEND_API_KEY and EMAIL_FROM on Vercel. </>}
                {!cronReady && <>The monthly run needs CRON_SECRET set on Vercel.</>}
              </p>
            )}
          </div>
        </Card>

        {!readOnly && (
          <Button type="submit" variant="primary" disabled={pending}>
            {pending && <LoaderCircle className="size-4 animate-spin" />}
            Save
          </Button>
        )}
      </fieldset>
    </form>
  );
}

/** Emails one month's invoices now, to the saved addresses. */
export function SendMonthButton({ month, label, unsure = false }: { month: string; label: string; unsure?: boolean }) {
  const router = useRouter();
  const notify = useToast();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        <Send className="size-4" />
        Email
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        title={`Email ${label}'s invoices?`}
        confirmLabel="Send"
        tone="primary"
        pending={pending}
        onConfirm={() =>
          startTransition(async () => {
            const result = await sendInvoicesAction(month);
            setOpen(false);
            if (!result.ok) {
              notify(result.error, "error");
              return;
            }
            notify(result.message ?? "Sent.");
            router.refresh();
          })
        }
      >
        Every invoice from {label} goes to the addresses saved under Monthly email, as PDFs with a spreadsheet.{" "}
        {unsure
          ? "The last try may already have gone out: check the inbox first, or this sends a second copy."
          : "Sending again is fine."}
      </ConfirmDialog>
    </>
  );
}
