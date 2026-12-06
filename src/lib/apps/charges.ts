import "server-only";

import { partnerConfig, partnerRequest, REQUEST_GAP_MS, type PartnerConfig } from "./partner";
import type { AppRow, AppStore, Money, StoreBilling } from "./types";

/**
 * The charges Shopify has taken for each of your Shopify apps, read from the
 * Partner API. Shopify does not tell an app its own charges through the Admin
 * API, so this is the only place "has been charged" comes from.
 *
 * One Partner API client serves every app in the organisation:
 * SHOPIFY_PARTNER_ID and SHOPIFY_PARTNER_API_TOKEN are set once here, and
 * each app names its Partner Dashboard app id in App settings
 * (`apps.app.partner_app_id`). Charges are matched to an app's stores by
 * their myshopify.com domain.
 */

/** 100 charges a page. A read that needs more, or longer than DEADLINE_MS, gives up rather than show partial totals. */
const MAX_PAGES = 50;
/** The page also waits for the app's store list; this keeps the two inside a minute together. */
const DEADLINE_MS = 20_000;
/** Charges change a few times a day per store, and a read pages through every charge the app ever took. */
const REUSE_MS = 10 * 60 * 1000;
/** How recent a read a fresh check still accepts. */
const FRESH_REUSE_MS = 5_000;
const DAY_MS = 24 * 60 * 60 * 1000;

const QUERY = `
  query AdminCharges($appId: ID!, $after: String) {
    transactions(appId: $appId, types: [APP_SUBSCRIPTION_SALE], first: 100, after: $after) {
      edges {
        cursor
        node {
          createdAt
          ... on AppSubscriptionSale {
            shop { myshopifyDomain }
            grossAmount { amount currencyCode }
            netAmount { amount currencyCode }
          }
        }
      }
      pageInfo { hasNextPage }
    }
  }
`;

/**
 * One charge: what the merchant paid (Shopify's gross amount, before its
 * fee). `amount` is null when Shopify gave no gross amount: the net payout
 * is a different figure and is never used in its place.
 */
export type Charge = { at: number; amount: number | null; currency: string | null };

/** One store's charges: every subscription charge. */
export type ChargeSummary = {
  count: number;
  /** Null when a charge has no amount or they are in more than one currency: there is no honest single total. */
  total: Money | null;
  last: { at: string; amount: number | null; currency: string | null } | null;
  /** Each charge, for the last-30-days figure, which depends on when it is asked. */
  charges: Charge[];
};

export type Charges =
  | { status: "off"; reason: string }
  /** `busy`: the first request never left this server (other Partner API reads held every turn); nothing is known about Shopify. */
  | { status: "failed"; reason: string; busy?: boolean }
  | {
      status: "ok";
      byShop: Map<string, ChargeSummary>;
      /** Charges Shopify names no shop for (it may leave the shop out). Counted in totals, matched to no store. */
      unattributed: Charge[];
      count: number;
    };

type Node = {
  createdAt?: string;
  shop?: { myshopifyDomain?: string } | null;
  grossAmount?: { amount?: string | number; currencyCode?: string } | null;
  netAmount?: { amount?: string | number; currencyCode?: string } | null;
} | null;

/**
 * Pure: charges per store from Partner API transaction nodes, in any order,
 * plus the charges Shopify names no shop for. Nodes are checked by
 * `isCharge` first.
 */
export function summarizeCharges(nodes: Node[]): { byShop: Map<string, ChargeSummary>; unattributed: Charge[] } {
  const byShop = new Map<string, ChargeSummary>();
  const unattributed: Charge[] = [];
  for (const node of nodes) {
    const gross = node?.grossAmount;
    const charge: Charge = {
      at: Date.parse(node?.createdAt ?? ""),
      amount: gross?.amount == null ? null : Number(gross.amount),
      currency: gross?.currencyCode ?? null,
    };
    /* Shopify hides some shops' domain as "REDACTED": such a charge counts, matched to no store. */
    const domain = node?.shop?.myshopifyDomain;
    const shop = domain && domain !== "REDACTED" ? domain.toLowerCase() : null;
    if (!shop) {
      unattributed.push(charge);
      continue;
    }
    const entry = byShop.get(shop) ?? { count: 0, total: null, last: null, charges: [] };
    entry.count += 1;
    entry.charges.push(charge);
    if (!entry.last || charge.at > Date.parse(entry.last.at)) {
      entry.last = { at: new Date(charge.at).toISOString(), amount: charge.amount, currency: charge.currency };
    }
    byShop.set(shop, entry);
  }
  for (const entry of byShop.values()) entry.total = addUp(entry.charges);
  return { byShop, unattributed };
}

/**
 * Adds charges in one currency. Null for none, when any amount is unknown,
 * when the currencies differ, or when the sum is not a usable number.
 */
function addUp(charges: { amount: number | null; currency: string | null }[]): Money | null {
  if (!charges.length) return null;
  const currency = charges[0].currency;
  let sum = 0;
  for (const charge of charges) {
    if (charge.amount === null || charge.currency !== currency) return null;
    sum += charge.amount;
  }
  return Math.abs(sum) <= MAX_AMOUNT ? { amount: Math.round(sum * 100) / 100, currency } : null;
}

/** Shopify's Money amount: a decimal string such as "49.0", or a number. */
const AMOUNT = /^-?\d+(\.\d+)?$/;
/** No real charge comes near this; anything past it is a broken record, and sums stay exact. */
const MAX_AMOUNT = 1e12;

/**
 * A charge summarizeCharges can count, each part checked as Shopify sends
 * it before anything is coerced (`Number(" ")` is 0): a date; a shop, which
 * Shopify may leave out (null) but never malformed; and a gross amount,
 * which may be missing (the charge then counts with no amount) but never
 * malformed or absurd.
 */
function isCharge(node: Node): boolean {
  if (typeof node?.createdAt !== "string" || Number.isNaN(Date.parse(node.createdAt))) return false;
  const shop = node.shop;
  if (
    shop != null &&
    !(
      typeof shop.myshopifyDomain === "string" &&
      (shop.myshopifyDomain === "REDACTED" || /^[a-z0-9][a-z0-9.-]*\.myshopify\.com$/i.test(shop.myshopifyDomain))
    )
  ) {
    return false;
  }
  const gross = node.grossAmount;
  if (gross == null) return true;
  const amount = gross.amount;
  return (
    (typeof amount === "string" ? AMOUNT.test(amount) : typeof amount === "number") &&
    Math.abs(Number(amount)) <= MAX_AMOUNT
  );
}

/** Every subscription charge one app has taken. Never throws. */
export async function readCharges(
  partnerAppId: string,
  {
    config = partnerConfig(),
    fetchImpl = fetch,
    gapMs = REQUEST_GAP_MS,
    deadlineMs = DEADLINE_MS,
    now = () => Date.now(),
  }: {
    config?: PartnerConfig | string;
    fetchImpl?: typeof fetch;
    gapMs?: number;
    deadlineMs?: number;
    now?: () => number;
  } = {},
): Promise<Charges> {
  if (typeof config === "string") return { status: "off", reason: config };
  const appId = `gid://partners/App/${partnerAppId}`;
  const deadline = now() + deadlineMs;
  const nodes: Node[] = [];
  let after: string | null = null;

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const answer = await partnerRequest(config, QUERY, { appId, after }, {
      deadline,
      permission: "View financials",
      fetchImpl,
      gapMs,
      now,
    });
    if (!answer.ok) {
      if (answer.tooLong && page === 0) return { status: "failed", reason: "This server was busy reading from Shopify, so the request was never sent. Try again in a minute.", busy: true };
      return {
        status: "failed",
        reason: answer.tooLong ? `Shopify took longer than ${deadlineMs / 1000}s to list the charges.` : answer.reason,
      };
    }
    const body = answer.data as {
      transactions?: { edges?: ({ cursor?: string; node: Node } | null)[]; pageInfo?: { hasNextPage?: boolean } } | null;
    };

    /* Only a well-formed page counts: a reply without the list, or a page
       that is empty yet says more follow, must never read as "no charges". */
    const connection = body.transactions;
    if (!connection || !Array.isArray(connection.edges) || typeof connection.pageInfo?.hasNextPage !== "boolean") {
      return { status: "failed", reason: "The Partner API sent a reply this admin does not understand." };
    }
    const edges = connection.edges;
    /* Every charge must be readable, including every entry around it: one
       that summarizeCharges would skip, or a null entry, would make the
       totals quietly smaller than what Shopify took. */
    if (!edges.every((edge): edge is { cursor?: string; node: Node } => edge !== null && isCharge(edge.node))) {
      return { status: "failed", reason: "The Partner API sent a charge this admin cannot read." };
    }
    for (const edge of edges) nodes.push(edge.node);
    if (!connection.pageInfo.hasNextPage) {
      return { status: "ok", ...summarizeCharges(nodes), count: nodes.length };
    }
    if (!edges.length) return { status: "failed", reason: "The Partner API said more charges follow, then sent none." };
    after = edges[edges.length - 1].cursor ?? null;
    if (!after) return { status: "failed", reason: "The Partner API sent a page without a cursor." };
  }
  return { status: "failed", reason: `More than ${MAX_PAGES * 100} charges: too many to read on each visit.` };
}

/* Kept per app id and per token, so a new token or app id is read afresh.
   Concurrent requests share one read; a failed read is not kept. */
const recent = new Map<string, { at: number; settled: boolean; charges: Promise<Charges> }>();

/** The app's charges, reused for REUSE_MS. `off` when the app has no Partner app id. */
export function loadCharges(app: AppRow, { fresh = false }: { fresh?: boolean } = {}): Promise<Charges> {
  if (!app.partnerAppId) {
    return Promise.resolve({ status: "off", reason: "No Shopify Partner app ID in this app's settings." });
  }
  const config = partnerConfig();
  if (typeof config === "string") return Promise.resolve({ status: "off", reason: config });

  const key = `${app.partnerAppId}\n${config.partnerId}\n${config.token}`;
  const kept = recent.get(key);
  /* A read still running is always shared. A fresh read (the settings check)
     also takes one finished moments ago, so several settings pages opened
     together do not each ask Shopify. */
  if (kept && (!kept.settled || Date.now() - kept.at < (fresh ? FRESH_REUSE_MS : REUSE_MS))) return kept.charges;

  const entry = { at: Date.now(), settled: false, charges: readCharges(app.partnerAppId, { config }) };
  recent.set(key, entry);
  /* A failed read, or one that threw, is never kept. */
  const forget = () => {
    entry.settled = true;
    if (recent.get(key) === entry) recent.delete(key);
  };
  entry.charges = entry.charges.then(
    (charges) => {
      if (charges.status === "ok") entry.settled = true;
      else forget();
      return charges;
    },
    (): Charges => {
      forget();
      return { status: "failed", reason: "Reading the charges failed unexpectedly." };
    },
  );
  return entry.charges;
}

function chargesFor(summary: ChargeSummary | undefined, now: number, unattributed: Charge[]): NonNullable<StoreBilling["charges"]> {
  const complete = !unattributed.length;
  const lastAt = summary?.last ? Date.parse(summary.last.at) : -Infinity;
  const newerUnmatched = unattributed.some((charge) => charge.at > lastAt);
  if (!summary) return { count: 0, total: null, last: null, recent: { count: 0, total: null }, complete, newerUnmatched };
  const inWindow = summary.charges.filter((charge) => charge.at <= now && now - charge.at <= 30 * DAY_MS);
  return {
    count: summary.count,
    total: summary.total,
    last: summary.last,
    recent: { count: inWindow.length, total: addUp(inWindow) },
    complete,
    newerUnmatched,
  };
}

/**
 * Every charge the app took in the last `days`, across all its shops, from
 * the charge records alone. Not joined to the store list: a shop the app no
 * longer lists (uninstalled, or missing from a partial list) still paid.
 * `amount` is null when it cannot be the whole truth (`why` says which);
 * `countComplete` is false when some charges name no shop, so the store
 * count may be low. Null without charge records.
 */
export function chargedWithin(
  charges: Charges,
  now = Date.now(),
  days = 30,
): { count: number; countComplete: boolean; amount: Money | null; why: "unknown" | "currencies" | null } | null {
  if (charges.status !== "ok") return null;
  const inWindow = (charge: Charge) => charge.at <= now && now - charge.at <= days * DAY_MS;
  let count = 0;
  const all: Charge[] = [];
  for (const summary of charges.byShop.values()) {
    const shopCharges = summary.charges.filter(inWindow);
    if (shopCharges.length) count += 1;
    all.push(...shopCharges);
  }
  const loose = charges.unattributed.filter(inWindow);
  all.push(...loose);
  if (!all.length) return { count: 0, countComplete: true, amount: { amount: 0, currency: "USD" }, why: null };
  const amount = addUp(all);
  return {
    count,
    countComplete: !loose.length,
    amount,
    why: amount
      ? null
      : all.some((charge) => charge.amount === null)
        ? "unknown"
        : all.some((charge) => charge.currency !== all[0].currency)
          ? "currencies"
          : "unknown",
  };
}

/**
 * The app's stores with their charges filled in. Only stores the app sends
 * billing for get them: an app without billing looks as it did. Without
 * charge records `charges` stays null, which the pages show as unknown,
 * never as "never charged". The Partner API names stores by their
 * myshopify.com domain, so a store listed under any other domain cannot be
 * matched and stays unknown too.
 */
/** The charges without those of the shops at these domains (stores taken out of tracking), for the app's figures. */
export function chargesWithout(charges: Charges, domains: Set<string>): Charges {
  if (charges.status !== "ok" || !domains.size) return charges;
  return { ...charges, byShop: new Map([...charges.byShop].filter(([domain]) => !domains.has(domain))) };
}

export function withCharges(stores: AppStore[], charges: Charges, now = Date.now()): AppStore[] {
  if (charges.status !== "ok") return stores.map((store) => (store.billing ? { ...store, billing: { ...store.billing, charges: null } } : store));
  return stores.map((store) => {
    if (!store.billing) return store;
    const domain = store.domain.toLowerCase();
    const matchable = store.platform === "shopify" && domain.endsWith(".myshopify.com");
    return {
      ...store,
      billing: { ...store.billing, charges: matchable ? chargesFor(charges.byShop.get(domain), now, charges.unattributed) : null },
    };
  });
}
