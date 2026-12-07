import type { AppStore, Money, StoreBilling } from "./types";

/**
 * Billing figures and wording for an app's stores, from the `billing` entry
 * each store carries. Pure and client-safe, so the cards, the table and the
 * store page say the same thing.
 */

/** A trial ending or a charge falling within this many days counts as soon. */
export const SOON_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

export const BILLING_STATE: Record<StoreBilling["state"], { label: string; tone: "ok" | "warn" | "bad" | "off" }> = {
  trial: { label: "Free trial", tone: "warn" },
  paying: { label: "Paying", tone: "ok" },
  free: { label: "No charge", tone: "off" },
  none: { label: "No plan", tone: "off" },
  unknown: { label: "Couldn't read", tone: "bad" },
};

/** "$99", "$1,099.50", or "99 EUR" for a currency Intl does not know. */
export function formatMoney({ amount, currency }: Money): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency ?? "USD",
      minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toLocaleString("en-US")} ${currency ?? ""}`.trim();
  }
}

/**
 * Whether the plan may still take a charge: a live plan (trial, paying, or
 * free with a paid change waiting) that is not cancelled, unless its next
 * charge is known to be $0.
 */
export function mayCharge(billing: StoreBilling): boolean {
  return (
    (billing.state === "trial" || billing.state === "paying" || billing.state === "free") &&
    !billing.cancelled &&
    billing.nextChargeAmount?.amount !== 0
  );
}

/**
 * The plan name to show: Shopify's once it has read the store's plan (none
 * when Shopify says there is no plan), else what the app reports, which may
 * be a tier kept after the plan ended.
 */
export function planName(store: AppStore): string | null {
  if (store.billing && store.billing.state !== "unknown") return store.billing.plan;
  return store.plan;
}

/** "$99 / month". */
export function formatPrice(billing: StoreBilling): string | null {
  if (!billing.price) return null;
  return billing.interval ? `${formatMoney(billing.price)} / ${billing.interval}` : formatMoney(billing.price);
}

/** Adds amounts in one currency. Null when there is nothing to add or the currencies differ. */
function addUp(amounts: Money[]): Money | null {
  if (!amounts.length) return null;
  const currency = amounts[0].currency;
  if (amounts.some((money) => money.currency !== currency)) return null;
  const total = amounts.reduce((sum, money) => sum + money.amount, 0);
  return { amount: Math.round(total * 100) / 100, currency };
}

export type BillingSummary = {
  /** Stores whose plan the app could not read: the plan counts below may be low by this many. */
  unread: number;
  onTrial: number;
  /** Trials ending within SOON_DAYS. */
  trialsEndingSoon: number;
  paying: number;
  /** Charges falling within SOON_DAYS: trials ending and paid periods renewing. */
  dueSoon: { count: number; amount: Money | null };
  /** Plans that may still take a charge (`mayCharge`) whose date or amount Shopify did not give: no due total is drawn while there are any. */
  undated: number;
  /** Of those, the ones with no date: each may fall inside the window, so the due count is a floor. */
  dateless: number;
  /** Active stores the app lists that Shopify's install list does not name: their plans may be missing from the counts, so no due total is drawn. */
  unlisted: number;
};

/**
 * The app-wide billing figures from every plan counted (plans.ts,
 * `plansForSummary`). Null when there are none, so an app without billing
 * shows no billing cards.
 */
export function summarizeBilling(
  billed: StoreBilling[],
  now = new Date(),
  { unlisted = 0 }: { unlisted?: number } = {},
): BillingSummary | null {
  if (!billed.length && !unlisted) return null;

  const time = now.getTime();
  const within = (iso: string | null, days: number) => {
    if (!iso) return false;
    const at = Date.parse(iso);
    return at >= time && at - time <= days * DAY_MS;
  };
  const trials = billed.filter((billing) => billing.state === "trial");
  /* A charge of $0 (a discount or a change to a free plan) takes nothing and is not counted. */
  const due = billed.filter((billing) => mayCharge(billing) && within(billing.nextChargeAt, SOON_DAYS));

  const unread = billed.filter((billing) => billing.state === "unknown").length;
  /* A plan that may still take a charge, whose date or amount is missing:
     it may be due this week, so no total can be the whole. */
  /* A missing amount only matters for a charge inside the window. */
  const undated = billed.filter(
    (billing) =>
      mayCharge(billing) && (!billing.nextChargeAt || (!billing.nextChargeAmount && within(billing.nextChargeAt, SOON_DAYS))),
  ).length;

  return {
    unread,
    onTrial: trials.length,
    trialsEndingSoon: trials.filter((billing) => within(billing.trialEndsAt, SOON_DAYS)).length,
    paying: billed.filter((billing) => billing.state === "paying").length,
    /* No total unless it can be the whole: every charge due has a known
       amount, and no plan, date or amount is missing (its charge may be due
       too). */
    dueSoon: {
      count: due.length,
      amount:
        !unread && !undated && !unlisted && due.every((billing) => billing.nextChargeAmount)
          ? addUp(due.flatMap((billing) => (billing.nextChargeAmount ? [billing.nextChargeAmount] : [])))
          : null,
    },
    undated,
    dateless: billed.filter((billing) => mayCharge(billing) && !billing.nextChargeAt).length,
    unlisted,
  };
}
