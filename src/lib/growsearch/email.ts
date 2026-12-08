import "server-only";

import type { AnnouncementContent } from "@/lib/announcements/contract";

import { createHmac } from "node:crypto";

/**
 * Merchant email lives in the Growsearch app: the contact list, the lifecycle
 * emails, and the sending are all there, next to the installs they describe.
 * This is the admin's window onto it, over the app's signed
 * `/api/portal/email` API (specified in the app's `docs/merchant-email.md`).
 *
 * The signature is the affiliate scheme pointed the other way — the same two
 * headers, an HMAC of timestamp and body under a shared secret — with the
 * path signed too, so a captured request cannot be replayed against another
 * operation. The secret is its own, `PORTAL_EMAIL_SECRET`, not the affiliate
 * one: a key that can write to a ledger should not also be able to email
 * every merchant, and the reverse.
 */

const DEFAULT_APP_URL = "https://smart-search-gsog.onrender.com";

/** The app is on a host that sleeps; a cold start can take most of a minute. */
const TIMEOUT_MS = 60 * 1000;

export type EmailResults = {
  sent: number;
  delivered: number;
  opened: number;
  clicked: number;
  bounced: number;
  complained: number;
  lastSentAt: string | null;
};

export type LifecycleEmail = EmailResults & { key: string };

export type Audience = "installed" | "all";

export type Campaign = EmailResults & {
  id: string;
  subject: string;
  audience: Audience;
  createdBy: string | null;
  createdAt: string;
  completedAt: string | null;
};

export type ContactStatus = "subscribed" | "unsubscribed" | "uninstalled" | "no_address";

export type Contact = {
  shop: string;
  shopName: string | null;
  email: string | null;
  /** Other addresses, usually the store's agency, that each get their own copy of every weekly report. */
  reportCopyEmails: string[];
  status: ContactStatus;
  subscribedAt: string;
  unsubscribedAt: string | null;
  uninstalledAt: string | null;
  sends: Send[];
};

/** One email sent to one store, and what became of it. */
export type Send = {
  emailKey: string;
  sentAt: string;
  deliveredAt: string | null;
  openedAt: string | null;
  clickedAt: string | null;
  bouncedAt: string | null;
  complainedAt: string | null;
  /** The address in To; null once erased. Older apps sent it only for a weekly report copy. */
  recipient?: string | null;
  /** The addresses in CC: a weekly report's copy addresses. Empty, or missing from older apps, when none. */
  cc?: string[];
};

/** What one send said: the subject and HTML that went out. */
export type SentEmail = Send & { shop: string; subject: string | null; html: string };

/**
 * Who gets the team alerts (new install, plan approved, uninstalled). `enabled`
 * is false on a deployment without OWNER_ALERT_EMAIL, which sends none.
 * `saved` is false until a list is first saved here; until then the alerts go
 * to OWNER_ALERT_EMAIL, the one address in `recipients`.
 */
export type OwnerAlerts = { enabled: boolean; saved: boolean; recipients: string[] };

export type EmailOverview = {
  /** Whether the app has its Resend credentials. False means nothing sends. */
  configured: boolean;
  ownerAlerts: OwnerAlerts;
  totals: { contacts: number; subscribed: number; unsubscribed: number; uninstalled: number };
  /** How many addresses a campaign to each audience would reach right now. */
  audiences: Record<Audience, number>;
  lifecycle: LifecycleEmail[];
  campaigns: Campaign[];
  contacts: Contact[];
  /**
   * What the app found reading delivery results back from Resend before
   * answering. `configured: false` means it has no key to read with, so the
   * delivered, opened, and clicked columns only fill from Resend's webhook.
   */
  resultsSync?: { configured: boolean; error?: boolean; checked?: number; recorded?: number };
};

export type CampaignInput = {
  id: string;
  subject: string;
  /** Empty for a release announcement, whose `announcement` is the email. */
  body: string;
  /** A release announcement's structured content, sent in the app's designed layout. */
  announcement?: AnnouncementContent;
  ctaLabel: string;
  ctaUrl: string;
  audience: Audience;
  createdBy: string;
  /** Present for a test: one sample goes here and nothing is stored. */
  testTo?: string;
};

export type CampaignReceipt =
  { test: true; sentTo: string } | { test?: false; id: string; created: boolean; recipients: number };

export type SweepReceipt = {
  configured: boolean;
  contacts: number;
  sent: { shop: string; emailKey: string }[];
  failed: { shop: string; message: string }[];
};

/** `refused`: the app answered and turned this request down, so this request did nothing. */
export type Answer<T> = { ok: true; data: T } | { ok: false; error: string; refused?: boolean };

/**
 * One signed call. Never throws: an admin page that cannot reach the app
 * should say so in a sentence, not fall over into the error boundary.
 */
async function call<T>(operation: string, payload: object): Promise<Answer<T>> {
  const secret = process.env.PORTAL_EMAIL_SECRET?.trim();
  if (!secret) {
    return { ok: false, error: "PORTAL_EMAIL_SECRET is not set on this deployment." };
  }

  const base = (process.env.GROWSEARCH_APP_URL?.trim() || DEFAULT_APP_URL).replace(/\/+$/, "");
  const path = `/api/portal/email/${operation}`;
  const body = JSON.stringify(payload);
  const timestamp = Date.now();
  const signature = createHmac("sha256", secret).update(`${timestamp}.${path}.${body}`).digest("hex");

  let response: Response;
  try {
    response = await fetch(`${base}${path}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-growmerce-timestamp": String(timestamp),
        "x-growmerce-signature": `sha256=${signature}`,
      },
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    return { ok: false, error: "The Growsearch app did not answer. Try again in a minute." };
  }

  const answer = (await response.json().catch(() => null)) as ({ ok?: boolean; error?: string } & T) | null;
  if (response.status === 401 || response.status === 503) {
    return {
      ok: false,
      error: "The Growsearch app refused the request. Check PORTAL_EMAIL_SECRET is the same on both sides.",
      refused: response.status === 401,
    };
  }
  if (!response.ok || !answer?.ok) {
    return {
      ok: false,
      error: answer?.error || `The Growsearch app answered ${response.status}.`,
      refused: response.status >= 400 && response.status < 500 && answer?.ok === false,
    };
  }
  return { ok: true, data: answer };
}

export function emailOverview(): Promise<Answer<EmailOverview>> {
  return call<EmailOverview>("overview", {});
}

export function sendCampaign(input: CampaignInput): Promise<Answer<CampaignReceipt>> {
  return call<CampaignReceipt>("send-campaign", input);
}

/** The email rendered for a sample store. Nothing is sent or stored. */
export function previewCampaign(input: CampaignInput): Promise<Answer<{ subject: string; html: string }>> {
  return call<{ subject: string; html: string }>("preview-campaign", input);
}

export type CampaignSettlement = { exists: false } | { exists: true; recipients: number; completed: boolean };

/**
 * Whether the app ever accepted this campaign, for a send whose answer was lost.
 * Sends nothing. "No" is final: the app withdraws the id, so a request still on
 * its way can't create it afterwards, and the next attempt needs a new id.
 */
export function settleCampaign(id: string): Promise<Answer<CampaignSettlement>> {
  return call<CampaignSettlement>("settle-campaign", { id });
}

export function runEmailSweep(): Promise<Answer<SweepReceipt>> {
  return call<SweepReceipt>("sweep", {});
}

export function sentEmail(shop: string, emailKey: string): Promise<Answer<SentEmail>> {
  return call<SentEmail>("email", { shop, emailKey });
}

/**
 * Addresses to add to a list and to take off it. A change rather than the
 * whole list: a list read when the page loaded would bring back an address
 * that unsubscribed or bounced since.
 */
export type EmailChange = { add: string[]; remove: string[] };

/**
 * Adds and removes addresses that get their own copy of a store's weekly
 * report, usually the agency that runs it. The app validates them and answers
 * with the list as saved.
 */
export function changeReportCopies(
  shop: string,
  change: EmailChange,
): Promise<Answer<{ shop: string; reportCopyEmails: string[] }>> {
  return call<{ shop: string; reportCopyEmails: string[] }>("change-report-copies", { shop, ...change });
}

/** Adds and removes who gets the team alerts. The app refuses to empty the list. */
export function changeOwnerAlertRecipients(change: EmailChange): Promise<Answer<{ ownerAlerts: OwnerAlerts }>> {
  return call<{ ownerAlerts: OwnerAlerts }>("change-owner-alert-recipients", change);
}
