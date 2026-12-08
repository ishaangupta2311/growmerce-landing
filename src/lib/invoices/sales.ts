import "server-only";

import { partnerConfig, partnerRequest, REQUEST_GAP_MS, type PartnerConfig } from "@/lib/apps/partner";
import type { AppRow } from "@/lib/apps/types";

/**
 * Every sale Shopify has made for one app, each with its own id, read from
 * the Partner API: what invoices are issued from. Subscriptions, usage and
 * one-time charges; refunds and credits are not sales and have no invoice.
 */

const MAX_PAGES = 50;
/** Invoice work runs in the background of a page, in a download or in the monthly email: it can wait longer than a page's figures. */
const DEADLINE_MS = 40_000;
const REUSE_MS = 5 * 60 * 1000;

const QUERY = `
  query InvoiceSales($appId: ID!, $after: String, $since: DateTime, $before: DateTime, $shop: String) {
    transactions(appId: $appId, createdAtMin: $since, createdAtMax: $before, myshopifyDomain: $shop, types: [APP_SUBSCRIPTION_SALE, APP_USAGE_SALE, APP_ONE_TIME_SALE], first: 100, after: $after) {
      edges {
        cursor
        node {
          __typename
          id
          createdAt
          ... on AppSubscriptionSale { billingInterval shop { name myshopifyDomain } grossAmount { amount currencyCode } netAmount { amount currencyCode } }
          ... on AppUsageSale { shop { name myshopifyDomain } grossAmount { amount currencyCode } netAmount { amount currencyCode } }
          ... on AppOneTimeSale { shop { name myshopifyDomain } grossAmount { amount currencyCode } netAmount { amount currencyCode } }
        }
      }
      pageInfo { hasNextPage }
    }
  }
`;

export type SaleKind = "subscription" | "usage" | "one_time";

export type Sale = {
  id: string;
  kind: SaleKind;
  at: Date;
  /** Null when Shopify hides the shop ("REDACTED"): such a sale cannot be invoiced to anybody. */
  shop: { domain: string; name: string } | null;
  gross: { amount: number; currency: string };
  /** What reached you, after Shopify's cut. Null when Shopify gave none, or gave it in another currency. */
  net: number | null;
  /** How many days a subscription charge pays for. Null when not a subscription or unknown. */
  periodDays: number | null;
};

/** A sale Shopify listed but this admin could not read (such as one with no amount), with its moment when that much was readable. */
export type UnreadableSale = { at: Date | null };

export type Sales =
  | { status: "off"; reason: string }
  | { status: "failed"; reason: string }
  | { status: "ok"; sales: Sale[]; unreadable: UnreadableSale[] };

type Money = { amount?: unknown; currencyCode?: unknown } | null | undefined;
type Node = {
  __typename?: unknown;
  id?: unknown;
  createdAt?: unknown;
  billingInterval?: unknown;
  shop?: { name?: unknown; myshopifyDomain?: unknown } | null;
  grossAmount?: Money;
  netAmount?: Money;
} | null;

const KIND: Record<string, SaleKind> = {
  AppSubscriptionSale: "subscription",
  AppUsageSale: "usage",
  AppOneTimeSale: "one_time",
};
const INTERVAL_DAYS: Record<string, number> = { EVERY_30_DAYS: 30, ANNUAL: 365 };
const AMOUNT = /^-?\d+(\.\d+)?$/;
const MAX_AMOUNT = 1e9;
const SHOP = /^[a-z0-9][a-z0-9.-]*\.myshopify\.com$/;

function amountOf(money: Money): { amount: number; currency: string } | null {
  if (!money || typeof money.currencyCode !== "string" || !/^[A-Z]{3}$/.test(money.currencyCode)) return null;
  const raw = money.amount;
  if (!(typeof raw === "string" ? AMOUNT.test(raw) : typeof raw === "number" && Number.isFinite(raw))) return null;
  const amount = Number(raw);
  return Math.abs(amount) <= MAX_AMOUNT ? { amount: Math.round(amount * 100) / 100, currency: money.currencyCode } : null;
}

/**
 * Pure: one sale from a Partner API node, or null when any part of it is not
 * as Shopify sends it. A sale must be wholly readable: an invoice with a
 * guessed amount is worse than none.
 */
export function toSale(node: Node): Sale | null {
  if (!node || typeof node.__typename !== "string" || !(node.__typename in KIND)) return null;
  if (typeof node.id !== "string" || !node.id || node.id.length > 200) return null;
  if (typeof node.createdAt !== "string" || Number.isNaN(Date.parse(node.createdAt))) return null;
  const gross = amountOf(node.grossAmount);
  if (!gross) return null;
  /* Net is only what reached you when it is in the same currency as the sale. */
  const netMoney = node.netAmount == null ? null : amountOf(node.netAmount);
  if (node.netAmount != null && !netMoney) return null;

  let shop: Sale["shop"] = null;
  if (node.shop != null) {
    const domain = typeof node.shop.myshopifyDomain === "string" ? node.shop.myshopifyDomain.toLowerCase() : null;
    if (domain === null) return null;
    if (domain !== "redacted") {
      if (!SHOP.test(domain)) return null;
      const name = typeof node.shop.name === "string" && node.shop.name.trim() ? node.shop.name.trim().slice(0, 200) : domain;
      shop = { domain, name };
    }
  }

  const kind = KIND[node.__typename];
  return {
    id: node.id,
    kind,
    at: new Date(node.createdAt),
    shop,
    gross,
    net: netMoney && netMoney.currency === gross.currency ? netMoney.amount : null,
    periodDays: kind === "subscription" && typeof node.billingInterval === "string" ? (INTERVAL_DAYS[node.billingInterval] ?? null) : null,
  };
}

/** Which sales to read: those since and/or before a moment, and/or one shop's. Every sale when empty. */
export type SalesScope = { since?: Date | null; before?: Date | null; shop?: string | null };

/** One app's sales in `scope`, oldest first. Never throws. */
export async function readSales(
  partnerAppId: string,
  {
    since = null,
    before = null,
    shop = null,
    config = partnerConfig(),
    fetchImpl = fetch,
    gapMs = REQUEST_GAP_MS,
    deadlineMs = DEADLINE_MS,
  }: SalesScope & { config?: PartnerConfig | string; fetchImpl?: typeof fetch; gapMs?: number; deadlineMs?: number } = {},
): Promise<Sales> {
  if (typeof config === "string") return { status: "off", reason: config };
  const appId = `gid://partners/App/${partnerAppId}`;
  const deadline = Date.now() + deadlineMs;
  const sales: Sale[] = [];
  const unreadable: UnreadableSale[] = [];
  let after: string | null = null;

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const answer = await partnerRequest(config, QUERY, { appId, after, since: since?.toISOString() ?? null, before: before?.toISOString() ?? null, shop }, { deadline, permission: "View financials", fetchImpl, gapMs });
    if (!answer.ok) return { status: "failed", reason: answer.reason };
    const connection = (answer.data as { transactions?: { edges?: unknown; pageInfo?: { hasNextPage?: unknown } } | null }).transactions;
    if (!connection || !Array.isArray(connection.edges) || typeof connection.pageInfo?.hasNextPage !== "boolean") {
      return { status: "failed", reason: "The Partner API sent a reply this admin does not understand." };
    }
    const edges = connection.edges as ({ cursor?: unknown; node?: Node } | null)[];
    for (const edge of edges) {
      const sale = edge ? toSale(edge.node ?? null) : null;
      if (sale) {
        sales.push(sale);
        continue;
      }
      /* Set aside, not guessed at: the rest are still invoiced, and a month this one may belong to is not emailed short. */
      const createdAt = edge?.node?.createdAt;
      const at = typeof createdAt === "string" && !Number.isNaN(Date.parse(createdAt)) ? new Date(createdAt) : null;
      unreadable.push({ at });
    }
    if (!connection.pageInfo.hasNextPage) {
      return { status: "ok", sales: sales.sort((a, b) => a.at.getTime() - b.at.getTime() || a.id.localeCompare(b.id)), unreadable };
    }
    const cursor = edges.at(-1)?.cursor;
    if (typeof cursor !== "string" || !cursor) return { status: "failed", reason: "The Partner API sent a page without a cursor." };
    after = cursor;
  }
  return { status: "failed", reason: `More than ${MAX_PAGES * 100} charges: too many to read at once.` };
}

/* Shared while running and reused for a few minutes when it worked, per app id and token. */
const recent = new Map<string, { at: number; settled: boolean; sales: Promise<Sales> }>();

/** The app's sales in `scope`, reused for REUSE_MS. `off` when the app has no Partner app id or the client is not set up. */
export function loadSales(
  app: Pick<AppRow, "partnerAppId">,
  { fresh = false, since = null, before = null, shop = null }: SalesScope & { fresh?: boolean } = {},
): Promise<Sales> {
  if (!app.partnerAppId) return Promise.resolve({ status: "off", reason: "No Shopify Partner app ID in this app's settings." });
  const config = partnerConfig();
  if (typeof config === "string") return Promise.resolve({ status: "off", reason: config });
  const key = `${app.partnerAppId}\n${since?.toISOString() ?? ""}\n${before?.toISOString() ?? ""}\n${shop ?? ""}\n${config.partnerId}\n${config.token}`;
  const kept = recent.get(key);
  /* A read still running is always shared; a fresh one (the monthly email) does not take a finished one. */
  if (kept && (!kept.settled || (!fresh && Date.now() - kept.at < REUSE_MS))) return kept.sales;

  const entry = {
    at: Date.now(),
    settled: false,
    sales: readSales(app.partnerAppId, { config, since, before, shop }).catch((): Sales => ({ status: "failed", reason: "Reading the charges failed unexpectedly." })),
  };
  recent.set(key, entry);
  void entry.sales.then((sales) => {
    entry.settled = true;
    if (sales.status !== "ok" && recent.get(key) === entry) recent.delete(key);
  });
  return entry.sales;
}
