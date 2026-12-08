import type { Metadata } from "next";
import { randomUUID } from "node:crypto";

import { saveOwnerAlertRecipients, saveReportCopies } from "@/app/admin/_actions/email";
import { requireAccess } from "@/lib/admin/session";
import { formatDate } from "@/lib/affiliate/format";
import {
  emailOverview,
  type Contact,
  type ContactStatus,
  type EmailResults,
  type OwnerAlerts,
} from "@/lib/growsearch/email";
import { Eye, Mail, Megaphone, Store } from "lucide-react";

import { StatusChip } from "@/components/admin/apps/bits";
import { EmailTabs } from "@/components/admin/email/EmailTabs";
import { isEmailTab, type EmailTab } from "@/components/admin/email/tabs";
import { buttonClass, Card, EmptyState, PageHeader } from "@/components/admin/ui";
import CampaignForm from "@/components/admin/email/CampaignForm";
import EmailListField from "@/components/admin/email/EmailListField";
import SentEmails, { type SendItem } from "@/components/admin/email/SentEmails";
import SweepButton from "@/components/admin/email/SweepButton";
import { allows } from "@/lib/team/permissions";

export const metadata: Metadata = { title: "Merchant email" };

/**
 * Merchant email: who is on the list, how each email performed, and sending a
 * one-off campaign. Everything on this page is read from, and done by, the
 * Growsearch app — see `src/lib/growsearch/email.ts`.
 *
 * Sending (the campaign form and the sweep) needs edit on Email; a role with
 * view gets the lists and results only.
 */

const LIFECYCLE: Record<string, { name: string; when: string }> = {
  welcome: {
    name: "Welcome",
    when: "On install, to a store with no searches yet.",
  },
  setup_nudge: {
    name: "Setup nudge",
    when: "Two days after install, if still no search has arrived.",
  },
  review_request: {
    name: "Review request",
    when: "After 100 searches over at least 14 days. Sent once.",
  },
  weekly_report: {
    name: "Weekly report",
    when: "Every Monday, last week's search numbers, to each store that had searches. All weeks added up.",
  },
  weekly_report_copy: {
    name: "Weekly report copy",
    when: "The same report, to the extra addresses set on the Stores tab. All weeks added up.",
  },
};

/**
 * Each week's report is its own send, keyed by the Monday the week began
 * (`weekly_report:2026-11-16`). A copy to one of a store's copy addresses
 * adds a short hash of the address and `:cc`; copies from before a store
 * could have several just add `:cc`. Either way a copy ends in `:cc`.
 */
const WEEKLY_REPORT_PREFIX = "weekly_report:";
const REPORT_COPY = /:cc$/;

const STATUS: Record<ContactStatus, { label: string; tone: "ok" | "warn" | "off" }> = {
  subscribed: { label: "Getting email", tone: "ok" },
  unsubscribed: { label: "Opted out", tone: "off" },
  uninstalled: { label: "Uninstalled", tone: "off" },
  no_address: { label: "No address", tone: "warn" },
};

function emailName(
  { emailKey: key, recipient }: Pick<Contact["sends"][number], "emailKey" | "recipient">,
  campaigns: Map<string, string>,
): string {
  if (key.startsWith("campaign:")) return campaigns.get(key.slice("campaign:".length)) ?? "Campaign";
  if (key.startsWith(WEEKLY_REPORT_PREFIX)) {
    // A store can have several copy addresses; each copy names its own.
    const name = REPORT_COPY.test(key)
      ? recipient
        ? `Weekly report copy to ${recipient}`
        : "Weekly report copy"
      : "Weekly report";
    const date = key.slice(WEEKLY_REPORT_PREFIX.length, WEEKLY_REPORT_PREFIX.length + "2026-11-16".length);
    const monday = new Date(`${date}T00:00:00Z`);
    return Number.isNaN(monday.getTime())
      ? name
      : `${name} (${monday.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })})`;
  }
  return LIFECYCLE[key]?.name ?? key;
}

/** Every send, newest first, labelled with its store and email, to open from a row. */
function sendItems(contacts: Contact[], campaigns: Map<string, string>): SendItem[] {
  return contacts
    .flatMap((contact) =>
      contact.sends.map((send) => ({
        ...send,
        shop: contact.shop,
        store: contact.shopName ?? contact.shop,
        to: send.recipient ?? (REPORT_COPY.test(send.emailKey) ? null : contact.email),
        email: emailName(send, campaigns),
      })),
    )
    .sort((a, b) => b.sentAt.localeCompare(a.sentAt));
}

/** "42%" of the emails sent, or "-" before any. */
function percent(count: number, sent: number): string {
  return sent === 0 ? "-" : `${Math.round((count / sent) * 100)}%`;
}

/**
 * How one email (or campaign) did: how many went out, and what share were
 * opened and clicked. Bounces and spam reports show only when there are some,
 * in red, since they are the ones to act on.
 */
function Results({ results }: { results: EmailResults }) {
  const figures = [
    { label: "sent", value: String(results.sent), title: undefined },
    {
      label: "opened",
      value: percent(results.opened, results.sent),
      title: `${results.opened} of ${results.sent}`,
    },
    {
      label: "clicked",
      value: percent(results.clicked, results.sent),
      title: `${results.clicked} of ${results.sent}`,
    },
  ];
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
      {figures.map((figure) => (
        <div key={figure.label} title={figure.title} className="text-right tabular-nums">
          <div className="text-sm font-semibold text-zinc-900">{figure.value}</div>
          <div className="text-[11px] text-zinc-500">{figure.label}</div>
        </div>
      ))}
      {results.bounced > 0 && <StatusChip tone="bad">{results.bounced} bounced</StatusChip>}
      {results.complained > 0 && <StatusChip tone="bad">{results.complained} marked spam</StatusChip>}
    </div>
  );
}

/** One email in a list: what it is on the left, how it did and a View button on the right. */
function EmailRow({
  name,
  about,
  results,
  last,
  sends,
  once = false,
}: {
  name: string;
  about: React.ReactNode;
  results: EmailResults;
  last: string | null;
  sends: SendItem[];
  /** A campaign goes out once, so its date is when it was sent, not the last time. */
  once?: boolean;
}) {
  return (
    <li className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold text-zinc-900">{name}</div>
        <div className="mt-0.5 text-xs leading-snug text-zinc-500">{about}</div>
      </div>
      <Results results={results} />
      <div className="flex items-center gap-3 sm:w-48 sm:justify-end">
        <span className="text-xs whitespace-nowrap text-zinc-500">
          {last ? `${once ? "Sent" : "Last"} ${formatDate(new Date(last))}` : "Not sent yet"}
        </span>
        {sends.length > 0 && (
          <SentEmails title={name} sends={sends} className={buttonClass("secondary", "sm")}>
            <Eye className="size-4" />
            View
          </SentEmails>
        )}
      </div>
    </li>
  );
}

/**
 * Who gets the emails Growsearch sends the team on a new install, an approved
 * plan, and an uninstall. One list for all three.
 */
function TeamAlerts({ alerts, canEdit }: { alerts: OwnerAlerts | undefined; canEdit: boolean }) {
  if (!alerts?.enabled) {
    return (
      <p className="text-sm text-zinc-600">
        Off. Set OWNER_ALERT_EMAIL on the Growsearch app to switch on the emails for new installs, approved plans, and
        uninstalls.
      </p>
    );
  }
  return (
    <div className="space-y-3">
      <p className="max-w-[70ch] text-sm text-zinc-600">
        Everyone here gets each alert.
        {!alerts.saved && " Until you change this list, they go to OWNER_ALERT_EMAIL on the Growsearch app."}
      </p>
      {canEdit ? (
        <div className="max-w-[36rem]">
          <EmailListField
            action={saveOwnerAlertRecipients}
            value={alerts.recipients}
            label="Team alert recipients"
            placeholder="teammate@growmerce.ai"
            keepOne
          />
        </div>
      ) : (
        <p className="text-sm text-zinc-900">{alerts.recipients.join(", ")}</p>
      )}
    </div>
  );
}

export default async function AdminEmailPage({ searchParams }: PageProps<"/admin/email">) {
  const admin = await requireAccess("email");
  const canSend = allows(admin.grant, "email", "edit");
  const requested = (await searchParams).tab;
  const tab: EmailTab = isEmailTab(requested) ? requested : "automatic";
  const answer = await emailOverview();

  if (!answer.ok) {
    return (
      <>
        <PageHeader title="Merchant email" description="Emails Growsearch sends to the merchants who installed it." />
        <Card title="Could not load merchant email">
          <EmptyState icon={<Mail className="size-5" />} title="The Growsearch app did not give us the list">
            {answer.error}
          </EmptyState>
        </Card>
      </>
    );
  }

  const overview = answer.data;
  const campaignSubjects = new Map(overview.campaigns.map((campaign) => [campaign.id, campaign.subject]));
  const sends = sendItems(overview.contacts, campaignSubjects);
  const sendsOf = (key: string) =>
    sends.filter((send) => {
      const weekly = send.emailKey.startsWith(WEEKLY_REPORT_PREFIX);
      const copy = weekly && REPORT_COPY.test(send.emailKey);
      if (key === "weekly_report") return weekly && !copy;
      if (key === "weekly_report_copy") return copy;
      return send.emailKey === key;
    });
  const { totals } = overview;

  const automatic = (
    <Card
      title="Automatic emails"
      description="Growsearch sends these by itself, checking once a day for who is due one."
      actions={canSend ? <SweepButton /> : undefined}
      bodyClassName="p-0 sm:p-0"
    >
      <ul className="divide-y divide-zinc-100">
        {overview.lifecycle.map((email) => (
          <EmailRow
            key={email.key}
            name={LIFECYCLE[email.key]?.name ?? email.key}
            about={LIFECYCLE[email.key]?.when}
            results={email}
            last={email.lastSentAt}
            sends={sendsOf(email.key)}
          />
        ))}
      </ul>
    </Card>
  );

  const campaigns = (
    <div className="space-y-6">
      <Card
        title="Sent campaigns"
        description="One-off emails written here and sent to every store at once."
        bodyClassName="p-0 sm:p-0"
      >
        {overview.campaigns.length === 0 ? (
          <div className="p-4 sm:p-5">
            <EmptyState icon={<Megaphone className="size-5" />} title="No campaign sent yet">
              {canSend ? "Write one below. Send yourself a test first." : "Campaigns appear here once one is sent."}
            </EmptyState>
          </div>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {overview.campaigns.map((campaign) => (
              <EmailRow
                key={campaign.id}
                name={campaign.subject}
                about={
                  <>
                    {campaign.audience === "all" ? "Every store, uninstalled too" : "Installed stores"}
                    {campaign.createdBy ? ` · by ${campaign.createdBy}` : ""}
                    {campaign.completedAt ? "" : " · still sending"}
                  </>
                }
                results={campaign}
                last={campaign.createdAt}
                once
                sends={sendsOf(`campaign:${campaign.id}`)}
              />
            ))}
          </ul>
        )}
      </Card>
      <Card title="Write a campaign">
        {canSend ? (
          <CampaignForm campaignId={randomUUID()} audiences={overview.audiences} adminEmail={admin.email} />
        ) : (
          <p className="text-sm text-zinc-600">View only. Your role can see what was sent but not send email.</p>
        )}
      </Card>
    </div>
  );

  const stores = (
    <Card
      title={`${overview.contacts.length} store${overview.contacts.length === 1 ? "" : "s"}`}
      description="Every store Growsearch can email. Add an agency’s address to send them each weekly report too."
      bodyClassName="p-0 sm:p-0"
    >
      {overview.contacts.length === 0 ? (
        <div className="p-4 sm:p-5">
          <EmptyState icon={<Store className="size-5" />} title="No store on the list yet">
            A store joins the first time its merchant opens Growsearch after installing.
          </EmptyState>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <caption className="sr-only">Every store on the merchant email list</caption>
            <thead className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase">
              <tr className="border-b border-zinc-100">
                <th className="px-4 py-2 font-semibold sm:px-5">Store</th>
                <th className="px-3 py-2 font-semibold">Merchant email</th>
                <th className="px-3 py-2 font-semibold">Also send weekly report to</th>
                <th className="px-4 py-2 text-right font-semibold sm:px-5">Emails sent</th>
              </tr>
            </thead>
            <tbody>
              {overview.contacts.map((contact) => {
                const received = sends.filter((send) => send.shop === contact.shop);
                const status = STATUS[contact.status];
                return (
                  <tr key={contact.shop} className="border-b border-zinc-100 align-top last:border-0">
                    <th scope="row" className="px-4 py-3 font-normal sm:px-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-zinc-900">{contact.shopName ?? contact.shop}</span>
                        <StatusChip tone={status.tone}>{status.label}</StatusChip>
                      </div>
                      <div className="mt-0.5 text-xs text-zinc-500">
                        {contact.shopName ? `${contact.shop} · ` : ""}joined{" "}
                        {formatDate(new Date(contact.subscribedAt))}
                      </div>
                    </th>
                    <td className="px-3 py-3 break-all text-zinc-700">
                      {contact.email ?? <span className="text-zinc-400">None</span>}
                    </td>
                    <td className="px-3 py-3">
                      {canSend ? (
                        <EmailListField
                          action={saveReportCopies}
                          shop={contact.shop}
                          value={contact.reportCopyEmails ?? []}
                          label={`Weekly report copies for ${contact.shopName ?? contact.shop}`}
                          placeholder="Add an address"
                        />
                      ) : contact.reportCopyEmails?.length ? (
                        <span className="block max-w-[30ch] break-words">{contact.reportCopyEmails.join(", ")}</span>
                      ) : (
                        <span className="text-zinc-400">None</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap sm:px-5">
                      {received.length === 0 ? (
                        <span className="text-zinc-400">None yet</span>
                      ) : (
                        <SentEmails
                          title={`Emails to ${contact.shopName ?? contact.shop}`}
                          sends={received}
                          className={buttonClass("secondary", "sm")}
                        >
                          <Eye className="size-4" />
                          {received.length}
                        </SentEmails>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );

  const alerts = (
    <Card
      title="Team alerts"
      description="An email to your team when a store installs Growsearch, approves a plan, or uninstalls."
    >
      <TeamAlerts alerts={overview.ownerAlerts} canEdit={canSend} />
    </Card>
  );

  return (
    <>
      <PageHeader title="Merchant email" description="Emails Growsearch sends to the merchants who installed it." />
      <div className="space-y-5">
        {!overview.configured && (
          <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Nothing is being sent: email is not set up on the Growsearch app. Set RESEND_API_KEY and EMAIL_FROM there.
          </p>
        )}

        <div className="grid grid-cols-3 gap-3">
          {[
            {
              label: "Getting email",
              value: totals.subscribed,
              note: "Installed and subscribed",
            },
            {
              label: "Opted out",
              value: totals.unsubscribed,
              note: "Unsubscribed, bounced or spam",
            },
            {
              label: "Uninstalled",
              value: totals.uninstalled,
              note: "No more automatic emails",
            },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-xs">
              <div className="text-xs font-semibold text-zinc-500">{stat.label}</div>
              <div className="mt-0.5 text-2xl font-bold text-zinc-900 tabular-nums">{stat.value}</div>
              <div className="text-[11px] text-zinc-500">{stat.note}</div>
            </div>
          ))}
        </div>

        <EmailTabs initial={tab} panels={{ automatic, campaigns, stores, alerts }} />

        <p className="max-w-[75ch] text-xs leading-relaxed text-zinc-500">
          {overview.resultsSync?.configured === false &&
            "Opened and clicked fill in only once RESEND_READ_API_KEY is set on the Growsearch app. "}
          {overview.resultsSync?.error &&
            "Could not read the latest results from Resend; these are the last ones stored. "}
          Opens are approximate: some mail apps load an email’s images without anyone reading it.
        </p>
      </div>
    </>
  );
}
