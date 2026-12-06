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
  test: { label: "Test plan", tone: "off" },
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
  onTrial: number;
  /** Trials ending within SOON_DAYS. */
  trialsEndingSoon: number;
  paying: number;
  /** Charges falling within SOON_DAYS: trials ending and paid periods renewing. */
  dueSoon: { count: number; amount: Money | null };
  /** Stores charged in the last 30 days, and every charge they paid in that time. Null when the app cannot see charges. */
  charged30d: { count: number; amount: Money | null } | null;
};

/** Null when no store carries billing, so an app without it shows no billing cards. */
export function summarizeBilling(stores: AppStore[], now = new Date()): BillingSummary | null {
  const billed = stores.flatMap((store) => (store.billing ? [store.billing] : []));
  if (!billed.length) return null;

  const time = now.getTime();
  const within = (iso: string | null, days: number) => {
    if (!iso) return false;
    const at = Date.parse(iso);
    return at >= time && at - time <= days * DAY_MS;
  };
  const trials = billed.filter((billing) => billing.state === "trial");
  const due = billed.filter(
    (billing) => (billing.state === "trial" || billing.state === "paying") && within(billing.nextChargeAt, SOON_DAYS),
  );

  const chargesKnown = billed.some((billing) => billing.charges !== null);
  /* Every charge in the window, not just each store's last: a renewal and a
     plan change in the same month are two charges. An app that sends no
     `recent` falls back to the last charge. */
  const recent = billed.flatMap((billing) => {
    const charges = billing.charges;
    if (!charges) return [];
    if (charges.recent) return charges.recent.count && charges.recent.total ? [charges.recent.total] : [];
    const last = charges.last;
    return last && time - Date.parse(last.at) <= 30 * DAY_MS ? [last] : [];
  });

  return {
    onTrial: trials.length,
    trialsEndingSoon: trials.filter((billing) => within(billing.trialEndsAt, SOON_DAYS)).length,
    paying: billed.filter((billing) => billing.state === "paying").length,
    dueSoon: { count: due.length, amount: addUp(due.flatMap((billing) => (billing.price ? [billing.price] : []))) },
    charged30d: chargesKnown ? { count: recent.length, amount: addUp(recent) } : null,
  };
}
