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
import {
  Bell,
  ChartColumn,
  ChevronDown,
  Eye,
  Forward,
  Hand,
  Mail,
  Megaphone,
  PenLine,
  Star,
  Store,
  UserMinus,
  UserX,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";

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

const LIFECYCLE: Record<string, { name: string; when: string; icon: LucideIcon }> = {
  welcome: {
    name: "Welcome",
    when: "On install, to a store with no searches yet.",
    icon: Hand,
  },
  setup_nudge: {
    name: "Setup nudge",
    when: "Two days after install, if still no search has arrived.",
    icon: Wrench,
  },
  review_request: {
    name: "Review request",
    when: "After 100 searches over at least 14 days. Sent once.",
    icon: Star,
  },
  weekly_report: {
    name: "Weekly report",
    when: "Every Monday, last week's search numbers, to each store that had searches, with the Stores tab's addresses in CC. All weeks added up.",
    icon: ChartColumn,
  },
  weekly_report_copy: {
    name: "Weekly report copy (before CC)",
    when: "Separate copies to the Stores tab's addresses, sent before the report put them in CC. All weeks added up.",
    icon: Forward,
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
    const date = reportWeek(key);
    const monday = new Date(`${date}T00:00:00Z`);
    return Number.isNaN(monday.getTime())
      ? name
      : `${name} (${monday.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })})`;
  }
  return LIFECYCLE[key]?.name ?? key;
}

/** The store's name, or its myshopify domain when it has none (or a blank one). */
function storeName(contact: Pick<Contact, "shopName" | "shop">): string {
  return contact.shopName?.trim() || contact.shop;
}

/**
 * Every send, newest first, labelled with its store and email, to open from a
 * row. A week's report now goes to the merchant with the copy addresses in
 * CC. Before that, each copy address got its own separate email; for those
 * weeks each send also lists where the others went, so opening any one shows
 * everyone who got that week's report.
 */
function sendItems(contacts: Contact[], campaigns: Map<string, string>): SendItem[] {
  return contacts
    .flatMap((contact) => {
      const items = contact.sends.map((send) => ({
        ...send,
        shop: contact.shop,
        store: storeName(contact),
        // An app from before every send carried its To leaves `recipient` out,
        // and then a merchant's send went to the store's address. A null is
        // an address that was not kept, or was erased: never guessed.
        to: send.recipient === undefined ? (REPORT_COPY.test(send.emailKey) ? null : contact.email) : send.recipient,
        email: emailName(send, campaigns),
        cc: send.cc ?? [],
        alsoTo: [] as string[],
      }));
      const weeks = Map.groupBy(
        items.filter((item) => item.emailKey.startsWith(WEEKLY_REPORT_PREFIX)),
        (item) => reportWeek(item.emailKey),
      );
      for (const week of weeks.values()) {
        // Everyone the week's report reached, in To or CC: in the week the
        // report moved to CC, some got a separate copy and others were CC'd.
        const addresses = new Set(week.flatMap((item) => [item.to, ...item.cc]).filter((to) => to !== null));
        for (const item of week) {
          const own = new Set([item.to, ...item.cc]);
          item.alsoTo = [...addresses].filter((address) => !own.has(address));
        }
      }
      return items;
    })
    .sort((a, b) => b.sentAt.localeCompare(a.sentAt));
}

/** The Monday a weekly report send is for (`2026-11-16`), shared by the report and its copies. */
function reportWeek(key: string): string {
  return key.slice(WEEKLY_REPORT_PREFIX.length, WEEKLY_REPORT_PREFIX.length + "2026-11-16".length);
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
    { label: "Sent", value: String(results.sent), title: undefined },
    {
      label: "Opened",
      value: percent(results.opened, results.sent),
      title: `${results.opened} of ${results.sent}`,
    },
    {
      label: "Clicked",
      value: percent(results.clicked, results.sent),
      title: `${results.clicked} of ${results.sent}`,
    },
  ];
  return (
    <div className="flex flex-wrap items-center gap-2">
      <dl className="flex divide-x divide-zinc-200 rounded-lg bg-zinc-50 py-1.5 ring-1 ring-zinc-200/70">
        {figures.map((figure) => (
          <div
            key={figure.label}
            title={figure.title}
            className="flex w-[4.25rem] flex-col-reverse px-2 text-center tabular-nums"
          >
            <dt className="text-[10.5px] font-semibold tracking-wide text-zinc-500 uppercase">{figure.label}</dt>
            <dd className="text-[15px] leading-tight font-bold text-zinc-900">{figure.value}</dd>
          </div>
        ))}
      </dl>
      {results.bounced > 0 && <StatusChip tone="bad">{results.bounced} bounced</StatusChip>}
      {results.complained > 0 && <StatusChip tone="bad">{results.complained} marked spam</StatusChip>}
    </div>
  );
}

/**
 * A titled block on a tab. The header sits on a tinted band with an icon, so
 * each block reads as one unit against the white rows below it.
 */
function Section({
  icon: Icon,
  title,
  description,
  actions,
  flush = false,
  collapsible = false,
  children,
}: {
  icon: LucideIcon;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  /** Rows and tables run edge to edge; other content gets padding. */
  flush?: boolean;
  /**
   * Starts closed, and the whole header opens and closes it. A native
   * <details>, so it needs no client code, and what is typed inside stays
   * put while it is closed.
   */
  collapsible?: boolean;
  children: React.ReactNode;
}) {
  const heading = (
    <>
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-zinc-700 shadow-xs ring-1 ring-zinc-200">
        <Icon className="size-[18px]" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="text-[15px] font-bold text-zinc-900">{title}</h2>
        {description && <p className="mt-0.5 text-xs leading-snug text-zinc-500">{description}</p>}
      </div>
    </>
  );
  const body = flush ? children : <div className="p-4 sm:p-5">{children}</div>;
  const box = "overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm";
  const band = "flex flex-wrap items-center gap-3 bg-zinc-50 px-4 py-3.5 sm:px-5";

  if (collapsible) {
    return (
      <details className={`group ${box}`}>
        <summary
          className={`${band} cursor-pointer list-none transition-colors group-open:border-b group-open:border-zinc-200 hover:bg-zinc-100/70 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand [&::-webkit-details-marker]:hidden`}
        >
          {heading}
          {actions}
          <ChevronDown
            aria-hidden
            className="size-5 shrink-0 text-zinc-500 transition-transform duration-200 group-open:rotate-180"
          />
        </summary>
        {body}
      </details>
    );
  }
  return (
    <section className={box}>
      <header className={`${band} border-b border-zinc-200`}>
        {heading}
        {actions}
      </header>
      {body}
    </section>
  );
}

/** One email in a list: what it is on the left, how it did and a View button on the right. */
function EmailRow({
  name,
  about,
  icon: Icon,
  results,
  last,
  sends,
  once = false,
}: {
  name: string;
  icon: LucideIcon;
  about: React.ReactNode;
  results: EmailResults;
  last: string | null;
  sends: SendItem[];
  /** A campaign goes out once, so its date is when it was sent, not the last time. */
  once?: boolean;
}) {
  return (
    <li className="flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-zinc-50/70 sm:flex-row sm:items-center sm:px-5">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-orange-50 text-brand ring-1 ring-orange-100">
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[15px] font-semibold text-zinc-900">{name}</div>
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
    <Section
      icon={Mail}
      title="Automatic emails"
      description="Growsearch sends these by itself, checking once a day for who is due one."
      actions={canSend ? <SweepButton /> : undefined}
      flush
    >
      <ul className="divide-y divide-zinc-200/70">
        {overview.lifecycle.map((email) => (
          <EmailRow
            key={email.key}
            name={LIFECYCLE[email.key]?.name ?? email.key}
            icon={LIFECYCLE[email.key]?.icon ?? Mail}
            about={LIFECYCLE[email.key]?.when}
            results={email}
            last={email.lastSentAt}
            sends={sendsOf(email.key)}
          />
        ))}
      </ul>
    </Section>
  );

  const campaigns = (
    <div className="space-y-6">
      <Section
        icon={Megaphone}
        title="Sent campaigns"
        description="One-off emails written here and sent to every store at once."
        flush
      >
        {overview.campaigns.length === 0 ? (
          <div className="p-4 sm:p-5">
            <EmptyState icon={<Megaphone className="size-5" />} title="No campaign sent yet">
              {canSend
                ? "Open Write a campaign below. Send yourself a test first."
                : "Campaigns appear here once one is sent."}
            </EmptyState>
          </div>
        ) : (
          <ul className="divide-y divide-zinc-200/70">
            {overview.campaigns.map((campaign) => (
              <EmailRow
                key={campaign.id}
                name={campaign.subject}
                icon={Megaphone}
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
      </Section>
      <Section
        icon={PenLine}
        title="Write a campaign"
        description="Send yourself a test first, then send it to merchants."
        collapsible
      >
        {canSend ? (
          <CampaignForm campaignId={randomUUID()} audiences={overview.audiences} adminEmail={admin.email} />
        ) : (
          <p className="text-sm text-zinc-600">View only. Your role can see what was sent but not send email.</p>
        )}
      </Section>
    </div>
  );

  const stores = (
    <Section
      icon={Store}
      title={`${overview.contacts.length} store${overview.contacts.length === 1 ? "" : "s"}`}
      description="Every store Growsearch can email. Add an agency’s address to CC them on each weekly report."
      flush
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
            <thead className="bg-zinc-100/70 text-[11px] font-semibold tracking-wide text-zinc-600 uppercase">
              <tr className="border-b border-zinc-200">
                <th className="px-4 py-2.5 font-semibold sm:px-5">Store</th>
                <th className="px-3 py-2.5 font-semibold">Merchant email</th>
                <th className="px-3 py-2.5 font-semibold">CC on weekly report</th>
                <th className="px-4 py-2.5 text-right font-semibold sm:px-5">Emails sent</th>
              </tr>
            </thead>
            <tbody>
              {overview.contacts.map((contact) => {
                const received = sends.filter((send) => send.shop === contact.shop);
                const status = STATUS[contact.status];
                return (
                  <tr
                    key={contact.shop}
                    className="border-b border-zinc-100 align-top transition-colors last:border-0 hover:bg-zinc-50/70"
                  >
                    <th scope="row" className="px-4 py-3.5 font-normal sm:px-5">
                      <div className="flex gap-3">
                        <span
                          aria-hidden
                          className="grid size-9 shrink-0 place-items-center rounded-lg bg-orange-50 text-sm font-bold text-brand uppercase ring-1 ring-orange-100"
                        >
                          {storeName(contact).charAt(0)}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-zinc-900">{storeName(contact)}</span>
                            <StatusChip tone={status.tone}>{status.label}</StatusChip>
                          </div>
                          <div className="mt-0.5 text-xs text-zinc-500">
                            {storeName(contact) !== contact.shop ? `${contact.shop} · ` : ""}joined{" "}
                            {formatDate(new Date(contact.subscribedAt))}
                          </div>
                        </div>
                      </div>
                    </th>
                    <td className="px-3 py-3.5 break-all text-zinc-700">
                      {contact.email ?? <span className="text-zinc-400">None</span>}
                    </td>
                    <td className="px-3 py-3.5">
                      {canSend ? (
                        <EmailListField
                          action={saveReportCopies}
                          shop={contact.shop}
                          value={contact.reportCopyEmails ?? []}
                          label={`Weekly report copies for ${storeName(contact)}`}
                          placeholder="Add an address"
                        />
                      ) : contact.reportCopyEmails?.length ? (
                        <span className="block max-w-[30ch] break-words">{contact.reportCopyEmails.join(", ")}</span>
                      ) : (
                        <span className="text-zinc-400">None</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap sm:px-5">
                      {received.length === 0 ? (
                        <span className="text-zinc-400">None yet</span>
                      ) : (
                        <SentEmails
                          title={`Emails to ${storeName(contact)}`}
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
    </Section>
  );

  const alerts = (
    <Section
      icon={Bell}
      title="Team alerts"
      description="An email to your team when a store installs Growsearch, approves a plan, or uninstalls."
    >
      <TeamAlerts alerts={overview.ownerAlerts} canEdit={canSend} />
    </Section>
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
              icon: Users,
              tile: "bg-emerald-50 text-emerald-600 ring-emerald-100",
            },
            {
              label: "Opted out",
              value: totals.unsubscribed,
              note: "Unsubscribed, bounced or spam",
              icon: UserMinus,
              tile: "bg-amber-50 text-amber-600 ring-amber-100",
            },
            {
              label: "Uninstalled",
              value: totals.uninstalled,
              note: "No more automatic emails",
              icon: UserX,
              tile: "bg-zinc-100 text-zinc-500 ring-zinc-200",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-sm"
            >
              <span className={`hidden size-10 shrink-0 place-items-center rounded-xl ring-1 sm:grid ${stat.tile}`}>
                <stat.icon className="size-5" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-zinc-500">{stat.label}</div>
                <div className="text-2xl leading-tight font-bold text-zinc-900 tabular-nums">{stat.value}</div>
                <div className="text-[11px] text-zinc-500">{stat.note}</div>
              </div>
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
