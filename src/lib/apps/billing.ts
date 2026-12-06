import type { Money, StoreBilling } from "./types";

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
  /** Trials and paying plans that will be charged but whose date or price Shopify did not give: no due total is drawn while there are any. */
  undated: number;
};

/**
 * The app-wide billing figures from every plan counted (plans.ts,
 * `plansForSummary`). Null when there are none, so an app without billing
 * shows no billing cards.
 */
export function summarizeBilling(billed: StoreBilling[], now = new Date()): BillingSummary | null {
  if (!billed.length) return null;

  const time = now.getTime();
  const within = (iso: string | null, days: number) => {
    if (!iso) return false;
    const at = Date.parse(iso);
    return at >= time && at - time <= days * DAY_MS;
  };
  const trials = billed.filter((billing) => billing.state === "trial");
  /* A charge of $0 (a discount or a change to a free plan) takes nothing and is not counted. */
  const due = billed.filter(
    (billing) => within(billing.nextChargeAt, SOON_DAYS) && billing.nextChargeAmount?.amount !== 0,
  );

  const unread = billed.filter((billing) => billing.state === "unknown").length;
  /* A paid plan still to be charged (not cancelled) whose date or amount is
     missing: its charge may be due this week, so no total can be the whole. */
  const undated = billed.filter(
    (billing) =>
      (billing.state === "trial" || billing.state === "paying") &&
      !billing.cancelled &&
      (!billing.nextChargeAt || !billing.nextChargeAmount),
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
        !unread && !undated && due.every((billing) => billing.nextChargeAmount)
          ? addUp(due.flatMap((billing) => (billing.nextChargeAmount ? [billing.nextChargeAmount] : [])))
          : null,
    },
    undated,
  };
}
