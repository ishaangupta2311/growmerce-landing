/**
 * Your apps: shapes shared by the pages, the Server Actions and the client
 * components. Client-safe: types and constants only.
 */

export const PLATFORMS = ["shopify", "woocommerce"] as const;
export type Platform = (typeof PLATFORMS)[number];

export const PLATFORM_LABEL: Record<Platform, string> = {
  shopify: "Shopify",
  woocommerce: "WooCommerce",
};

/** What the admin knows about an app: a row in `apps.app`. */
export type AppRow = {
  id: string;
  name: string;
  platforms: Platform[];
  baseUrl: string;
  /** The name of the environment variable holding the shared secret. */
  secretEnv: string;
  iconUrl: string | null;
  /** The app's id in the Shopify Partner Dashboard, for its charges. Null for none. */
  partnerAppId: string | null;
};

/**
 * One store in an app's list, as every app answers it. The contract is
 * documented in the Growsearch repo, docs/admin-portal-stores.md.
 */
export type AppStore = {
  /** The app's own id for the store, e.g. "shopify:northwind.myshopify.com". */
  id: string;
  platform: string;
  name: string;
  domain: string;
  plan: string | null;
  status: "active" | "uninstalled";
  /** ISO dates. */
  since: string | null;
  inactiveSince: string | null;
  /** Null when the app could not count this store. */
  activity: {
    label: string;
    /** `30d`: the last 30 days, with a daily series. `month`: this calendar month so far. */
    period: "30d" | "month";
    total: number;
    previousTotal: number | null;
    daily: number[] | null;
  } | null;
  /** Whether the app can show this store's dashboard. */
  dashboard: boolean;
  /** Where the store stands with its plan. Left out by apps without billing. */
  billing?: StoreBilling | null;
};

export type Money = { amount: number; currency: string | null };

/**
 * A Shopify store's plan, read by this admin from the Partner API
 * (plans.ts), plus its charges, also from the Partner API (charges.ts).
 */
export type StoreBilling = {
  /**
   * `free`: a plan whose charges come to $0, such as a development store's
   * no-charge approval (Shopify does not mark those otherwise). `none`: no
   * active plan (every uninstalled store). `unknown`: the plan could not be read.
   */
  state: "trial" | "paying" | "free" | "none" | "unknown";
  plan: string | null;
  /** What the next charge takes, after any discount and plan change waiting for it. Null without a next charge, or when it cannot be told. */
  price: Money | null;
  interval: "month" | "year" | null;
  /** ISO. Only during a trial. */
  trialEndsAt: string | null;
  /** ISO. When the next charge falls: the trial's end during a trial, the billing period's end once paying. */
  nextChargeAt: string | null;
  /** ISO. Set when the merchant cancelled: the plan runs to here and is not charged again. */
  endsAt: string | null;
  /** Filled in by this admin. Missing or null when charge records are not available, which is not the same as none. */
  charges?: {
    count: number;
    total: Money | null;
    /** `amount` is null when Shopify gave no gross amount for it. */
    last: { at: string; amount: number | null; currency: string | null } | null;
    /** Charges in the last 30 days. */
    recent: { count: number; total: Money | null };
  } | null;
};

export type StoreList = {
  stores: AppStore[];
  /** When the app built the list, ISO. */
  generatedAt: string;
};

/** A store plus whether an admin starred it, for the store table. */
export type StoreRow = AppStore & { starred: boolean };

/** The secret's environment variable must be named like this. Mirrors the check in migrations/0011_apps.sql. */
export const SECRET_ENV_PATTERN = /^[A-Z][A-Z0-9_]{0,40}_ANALYTICS_SECRET$/;
