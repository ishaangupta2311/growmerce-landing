import "server-only";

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

/** Partner API version; Shopify supports each for a year. */
const API_VERSION = "2026-10";
const PAGE_TIMEOUT_MS = 15_000;
/** 100 charges a page. A read that needs more, or longer than DEADLINE_MS, gives up rather than show partial totals. */
const MAX_PAGES = 50;
/** The page also waits for the app's store list; this keeps the two inside a minute together. */
const DEADLINE_MS = 20_000;
/** The Partner API allows four requests a second per client. */
const PAGE_GAP_MS = 300;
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

/** One store's charges: every subscription charge, what the merchant paid (before Shopify's fee). */
export type ChargeSummary = {
  count: number;
  /** Null when the charges are in more than one currency: there is no honest single total. */
  total: Money | null;
  last: (Money & { at: string }) | null;
  /** Each charge, for the last-30-days figure, which depends on when it is asked. */
  charges: (Money & { at: number })[];
};

export type Charges =
  | { status: "off"; reason: string }
  | { status: "failed"; reason: string }
  | { status: "ok"; byShop: Map<string, ChargeSummary>; count: number };

type PartnerConfig = { partnerId: string; token: string };

/** The organisation's Partner API client, or a sentence saying what is missing. */
export function partnerConfig(env: NodeJS.ProcessEnv = process.env): PartnerConfig | string {
  const partnerId = env.SHOPIFY_PARTNER_ID?.trim();
  const token = env.SHOPIFY_PARTNER_API_TOKEN?.trim();
  if (!partnerId || !token) return "SHOPIFY_PARTNER_ID and SHOPIFY_PARTNER_API_TOKEN are not set on this site.";
  if (!/^\d+$/.test(partnerId)) return "SHOPIFY_PARTNER_ID should be the number in the Partner Dashboard's address.";
  return { partnerId, token };
}

type Node = {
  createdAt?: string;
  shop?: { myshopifyDomain?: string } | null;
  grossAmount?: { amount?: string | number; currencyCode?: string } | null;
  netAmount?: { amount?: string | number; currencyCode?: string } | null;
} | null;

/** Pure: charges per store from Partner API transaction nodes, in any order. */
export function summarizeCharges(nodes: Node[]): Map<string, ChargeSummary> {
  const byShop = new Map<string, ChargeSummary>();
  for (const node of nodes) {
    const shop = node?.shop?.myshopifyDomain?.toLowerCase();
    const money = node?.grossAmount ?? node?.netAmount;
    const amount = Number(money?.amount);
    const at = Date.parse(node?.createdAt ?? "");
    if (!shop || money?.amount == null || !Number.isFinite(amount) || Number.isNaN(at)) continue;

    const currency = money.currencyCode ?? null;
    const entry = byShop.get(shop) ?? { count: 0, total: null, last: null, charges: [] };
    entry.count += 1;
    entry.charges.push({ at, amount, currency });
    if (!entry.last || at > Date.parse(entry.last.at)) entry.last = { at: new Date(at).toISOString(), amount, currency };
    byShop.set(shop, entry);
  }
  for (const entry of byShop.values()) entry.total = addUp(entry.charges);
  return byShop;
}

/** Adds charges in one currency; null for none, or when currencies differ. */
function addUp(charges: Money[]): Money | null {
  if (!charges.length) return null;
  const currency = charges[0].currency;
  if (charges.some((charge) => charge.currency !== currency)) return null;
  return { amount: Math.round(charges.reduce((sum, charge) => sum + charge.amount, 0) * 100) / 100, currency };
}

/** Shopify's Money amount: a decimal string such as "49.0", or a number. */
const AMOUNT = /^-?\d+(\.\d+)?$/;

/**
 * A charge summarizeCharges can count: a shop, a date and an amount, each
 * checked as Shopify sends it before anything is coerced (`Number(" ")` is 0).
 */
function isCharge(node: Node): boolean {
  const money = node?.grossAmount ?? node?.netAmount;
  const amount = money?.amount;
  return (
    typeof node?.shop?.myshopifyDomain === "string" &&
    /^[a-z0-9][a-z0-9.-]*\.myshopify\.com$/i.test(node.shop.myshopifyDomain) &&
    typeof node.createdAt === "string" &&
    !Number.isNaN(Date.parse(node.createdAt)) &&
    (typeof amount === "string" ? AMOUNT.test(amount) : typeof amount === "number") &&
    Number.isFinite(Number(amount))
  );
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/* The Partner API's limit is per client, shared by every app's read. A
   request goes out only when the last one on its token went out at least
   `gapMs` before, checked at the moment it is sent, so a stalled server
   waking several waiters at once still sends them one by one (on this server
   instance; other instances keep their own, and a 429 then reads as a
   failure). */
const lastSent = new Map<string, number>();

/**
 * Waits until the token's turn could be free. Does not take it: the caller
 * takes it with `takeTurn` in the same step that sends, so nothing can run
 * between the two. False when the turn comes after `deadline`.
 */
async function awaitTurn(token: string, gapMs: number, deadline: number): Promise<boolean> {
  for (;;) {
    const now = Date.now();
    const free = (lastSent.get(token) ?? -Infinity) + gapMs;
    if (now >= free) return true;
    if (free > deadline) return false;
    await wait(free - now);
  }
}

/** Takes the turn if it is still free right now; false when another request took it first. */
function takeTurn(token: string, gapMs: number): boolean {
  const now = Date.now();
  if (now < (lastSent.get(token) ?? -Infinity) + gapMs) return false;
  lastSent.set(token, now);
  return true;
}

/** Every subscription charge one app has taken. Never throws. */
export async function readCharges(
  partnerAppId: string,
  {
    config = partnerConfig(),
    fetchImpl = fetch,
    gapMs = PAGE_GAP_MS,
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
  const url = `https://partners.shopify.com/${config.partnerId}/api/${API_VERSION}/graphql.json`;
  const appId = `gid://partners/App/${partnerAppId}`;
  const deadline = now() + deadlineMs;
  const nodes: Node[] = [];
  let after: string | null = null;

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const tooLong = { status: "failed" as const, reason: `Shopify took longer than ${deadlineMs / 1000}s to list the charges.` };
    /* Wait for a free turn, then take it and send in one synchronous step.
       Whoever wakes first sends; the rest find it taken and wait again. */
    let left = 0;
    for (;;) {
      if (!(await awaitTurn(config.token, gapMs, Date.now() + (deadline - now())))) return tooLong;
      left = deadline - now();
      if (left <= 0) return tooLong;
      if (takeTurn(config.token, gapMs)) break;
    }

    let body: {
      data?: { transactions?: { edges?: ({ cursor?: string; node: Node } | null)[]; pageInfo?: { hasNextPage?: boolean } } | null };
      errors?: { message?: string }[];
    };
    try {
      const response = await fetchImpl(url, {
        method: "POST",
        headers: { "content-type": "application/json", "x-shopify-access-token": config.token },
        body: JSON.stringify({ query: QUERY, variables: { appId, after } }),
        cache: "no-store",
        signal: AbortSignal.timeout(Math.min(PAGE_TIMEOUT_MS, left)),
      });
      if (response.status === 401 || response.status === 403) {
        return { status: "failed", reason: "Shopify refused the Partner API token. It needs the View financials permission." };
      }
      if (!response.ok) return { status: "failed", reason: `The Partner API answered ${response.status}.` };
      body = await response.json();
    } catch {
      return { status: "failed", reason: "The Partner API did not answer." };
    }
    if (!body || typeof body !== "object") {
      return { status: "failed", reason: "The Partner API sent a reply this admin does not understand." };
    }
    if (body.errors?.length) {
      console.warn(`[apps] Partner API refused the charges read: ${body.errors[0].message?.slice(0, 200)}`);
      return { status: "failed", reason: `Shopify: ${body.errors[0].message?.slice(0, 160) ?? "the read was refused."}` };
    }

    /* Only a well-formed page counts: a reply without the list, or a page
       that is empty yet says more follow, must never read as "no charges". */
    const connection = body.data?.transactions;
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
      return { status: "ok", byShop: summarizeCharges(nodes), count: nodes.length };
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

function chargesFor(summary: ChargeSummary | undefined, now: number): NonNullable<StoreBilling["charges"]> {
  if (!summary) return { count: 0, total: null, last: null, recent: { count: 0, total: null } };
  const inWindow = summary.charges.filter((charge) => charge.at <= now && now - charge.at <= 30 * DAY_MS);
  return {
    count: summary.count,
    total: summary.total,
    last: summary.last,
    recent: { count: inWindow.length, total: addUp(inWindow) },
  };
}

/**
 * Every charge the app took in the last `days`, across all its shops, from
 * the charge records alone. Not joined to the store list: a shop the app no
 * longer lists (uninstalled, or missing from a partial list) still paid.
 * `amount` is null when the charges are in more than one currency. Null
 * without charge records.
 */
export function chargedWithin(
  charges: Charges,
  now = Date.now(),
  days = 30,
): { count: number; amount: Money | null } | null {
  if (charges.status !== "ok") return null;
  let count = 0;
  const inWindow: (Money & { at: number })[] = [];
  for (const summary of charges.byShop.values()) {
    const shopCharges = summary.charges.filter((charge) => charge.at <= now && now - charge.at <= days * DAY_MS);
    if (shopCharges.length) count += 1;
    inWindow.push(...shopCharges);
  }
  return { count, amount: inWindow.length ? addUp(inWindow) : { amount: 0, currency: "USD" } };
}

/**
 * The app's stores with their charges filled in. Only stores the app sends
 * billing for get them: an app without billing looks as it did. Without
 * charge records `charges` stays null, which the pages show as unknown,
 * never as "never charged". The Partner API names stores by their
 * myshopify.com domain, so a store listed under any other domain cannot be
 * matched and stays unknown too.
 */
export function withCharges(stores: AppStore[], charges: Charges, now = Date.now()): AppStore[] {
  if (charges.status !== "ok") return stores.map((store) => (store.billing ? { ...store, billing: { ...store.billing, charges: null } } : store));
  return stores.map((store) => {
    if (!store.billing) return store;
    const domain = store.domain.toLowerCase();
    const matchable = store.platform === "shopify" && domain.endsWith(".myshopify.com");
    return {
      ...store,
      billing: { ...store.billing, charges: matchable ? chargesFor(charges.byShop.get(domain), now) : null },
    };
  });
}
