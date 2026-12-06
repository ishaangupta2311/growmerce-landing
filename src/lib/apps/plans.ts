import "server-only";

import { after } from "next/server";

import { partnerConfig, partnerRequest, REQUEST_GAP_MS, type PartnerConfig } from "./partner";
import type { AppRow, AppStore, Money, StoreBilling } from "./types";

/**
 * Where each of an app's Shopify stores stands with its plan, read from the
 * Partner API's `activeSubscription`, which Shopify names the source to
 * trust for Shopify App Pricing. The Admin API's view can show a downgrade
 * before it happens and leave the renewal date out, so it is not used.
 *
 * Two reads, both with the organisation's Partner API client (partner.ts,
 * Manage apps permission): the app's install history, for which shops have
 * it installed now and their Shopify ids, then one `activeSubscription` per
 * installed shop. Shopify answers those one at a time, about one a second,
 * so only the first read of a shop's plan is waited for: later visits show
 * the last plan read (see STALE_MS) while a new read runs. Shops a cold read
 * could not reach in time show as unread and are read first on the next visit.
 */

const MAX_PAGES = 50;
/** Plans and installs change a few times a day; the merchant's own app sees changes at once. */
const REUSE_MS = 10 * 60 * 1000;
/** The install history is one cheap request; re-read often so a new install soon gets its plan. */
const INSTALLS_REUSE_MS = 2 * 60 * 1000;
/**
 * Shopify answers plan reads one after another, about one a second, so a
 * page does not wait for them once it has read a store's plan: it shows the
 * last plan read, up to this old, while a new read runs.
 */
const STALE_MS = 60 * 60 * 1000;
/** How recent a read a fresh check still accepts. */
const FRESH_REUSE_MS = 5_000;
/** The page also waits for the app's store list; the plans are read alongside it. */
const DEADLINE_MS = 20_000;

const INSTALLS_QUERY = `
  query AdminInstalls($appId: ID!, $after: String) {
    app(id: $appId) {
      events(types: [RELATIONSHIP_INSTALLED, RELATIONSHIP_UNINSTALLED], first: 100, after: $after) {
        edges {
          cursor
          node { type occurredAt shop { id myshopifyDomain } }
        }
        pageInfo { hasNextPage }
      }
    }
  }
`;

const ITEM = `
  handle
  description
  price { __typename currency ... on FlatRatePrice { amount } }
  discount { amount percentage originalDiscountCycles remainingDiscountCycles }
`;

const PLAN_QUERY = `
  query AdminPlan($appId: ID!, $shopId: ID!) {
    activeSubscription(appId: $appId, shopId: $shopId) {
      billingPeriod
      cancelAtEndOfCycle
      trialEndsAt
      currentBillingCycle { endTime }
      items { ${ITEM} }
      pendingUpdate { billingPeriod items { ${ITEM} } }
    }
  }
`;

const SHOP_DOMAIN = /^[a-z0-9][a-z0-9.-]*\.myshopify\.com$/i;
const DECIMAL = /^-?\d+(\.\d+)?$/;
/** No real price comes near this; past it the record is broken. */
const MAX_AMOUNT = 1e12;

type Options = { config?: PartnerConfig | string; fetchImpl?: typeof fetch; gapMs?: number; now?: () => number };

export type Installs =
  | { status: "off"; reason: string }
  /** `busy`: the first request never left this server (other Partner API reads held every turn). */
  | { status: "failed"; reason: string; busy?: boolean }
  | { status: "ok"; shops: InstalledShop[] };

/** A shop with the app installed: its Shopify shop id (the number), and its myshopify.com domain in lower case, or null when Shopify hides it. */
export type InstalledShop = { id: string; domain: string | null };

type InstallNode = { type?: unknown; occurredAt?: unknown; shop?: { id?: unknown; myshopifyDomain?: unknown } | null } | null;

/**
 * Pure: the shops whose latest install event is an install, from Partner
 * API events in any order, by domain. Events are grouped by Shopify's shop
 * id: Shopify hides the domain of some shops (it sends "REDACTED", seen on
 * closed stores). Such a shop is still listed, with no domain: its plan
 * counts app-wide, though it matches no store row. Null when an event is
 * otherwise not readable: a skipped event could leave an uninstalled shop
 * listed as installed.
 */
export function installedShops(nodes: InstallNode[]): InstalledShop[] | null {
  const latest = new Map<string, { at: number; installed: boolean; domain: string | null; domainAt: number }>();
  for (const node of nodes) {
    const domain = node?.shop?.myshopifyDomain;
    const id = typeof node?.shop?.id === "string" ? /^gid:\/\/partners\/Shop\/(\d+)$/.exec(node.shop.id)?.[1] : undefined;
    const at = typeof node?.occurredAt === "string" ? Date.parse(node.occurredAt) : NaN;
    const type = node?.type;
    if (!id || Number.isNaN(at)) return null;
    if (type !== "RELATIONSHIP_INSTALLED" && type !== "RELATIONSHIP_UNINSTALLED") return null;
    if (typeof domain !== "string" || !(SHOP_DOMAIN.test(domain) || domain === "REDACTED")) return null;
    const known = domain === "REDACTED" ? null : domain.toLowerCase();
    const seen = latest.get(id);
    /* On a tie the uninstall wins: a shop wrongly shown as uninstalled is read as no plan, never charged. */
    const newer = !seen || at > seen.at || (at === seen.at && type === "RELATIONSHIP_UNINSTALLED");
    /* A shop can change its myshopify domain: the newest event that names one wins. */
    const newerName = known !== null && (!seen?.domain || at >= seen.domainAt);
    latest.set(id, {
      at: newer ? at : seen.at,
      installed: newer ? type === "RELATIONSHIP_INSTALLED" : seen.installed,
      domain: newerName ? known : (seen?.domain ?? null),
      domainAt: newerName ? at : (seen?.domainAt ?? -Infinity),
    });
  }
  return [...latest].flatMap(([id, shop]) => (shop.installed ? [{ id, domain: shop.domain }] : []));
}

/** Which shops have the app installed now, from its install history. Never throws. */
export async function readInstalls(
  partnerAppId: string,
  { config = partnerConfig(), fetchImpl, gapMs = REQUEST_GAP_MS, now = () => Date.now(), deadlineMs = DEADLINE_MS }: Options & {
    deadlineMs?: number;
  } = {},
): Promise<Installs> {
  if (typeof config === "string") return { status: "off", reason: config };
  const deadline = now() + deadlineMs;
  const nodes: InstallNode[] = [];
  let after: string | null = null;
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const answer = await partnerRequest(config, INSTALLS_QUERY, { appId: `gid://partners/App/${partnerAppId}`, after }, {
      deadline,
      permission: "Manage apps",
      fetchImpl,
      gapMs,
      now,
    });
    if (!answer.ok) {
      if (answer.tooLong && page === 0) return { status: "failed", reason: "This server was busy reading from Shopify, so the request was never sent. Try again in a minute.", busy: true };
      return { status: "failed", reason: answer.reason };
    }
    const events = (answer.data.app as { events?: unknown } | null)?.events as
      | { edges?: unknown; pageInfo?: { hasNextPage?: unknown } }
      | undefined;
    if (!events || !Array.isArray(events.edges) || typeof events.pageInfo?.hasNextPage !== "boolean") {
      return { status: "failed", reason: "The Partner API sent an install history this admin does not understand." };
    }
    const edges = events.edges as ({ cursor?: unknown; node?: InstallNode } | null)[];
    if (edges.some((edge) => !edge || typeof edge !== "object")) {
      return { status: "failed", reason: "The Partner API sent an install event this admin cannot read." };
    }
    for (const edge of edges) nodes.push(edge!.node ?? null);
    if (!events.pageInfo.hasNextPage) {
      const shops = installedShops(nodes);
      return shops
        ? { status: "ok", shops }
        : { status: "failed", reason: "The Partner API sent an install event this admin cannot read." };
    }
    const cursor = edges.at(-1)?.cursor;
    if (typeof cursor !== "string" || !cursor) {
      return { status: "failed", reason: "The Partner API sent a page of installs without a cursor." };
    }
    after = cursor;
  }
  return { status: "failed", reason: `More than ${MAX_PAGES * 100} install events: too many to read on each visit.` };
}

type Item = {
  handle?: unknown;
  description?: unknown;
  price?: { __typename?: unknown; currency?: unknown; amount?: unknown } | null;
  discount?: {
    amount?: unknown;
    percentage?: unknown;
    originalDiscountCycles?: unknown;
    remainingDiscountCycles?: unknown;
  } | null;
};

export type Subscription = {
  billingPeriod?: unknown;
  cancelAtEndOfCycle?: unknown;
  trialEndsAt?: unknown;
  currentBillingCycle?: { endTime?: unknown } | null;
  items?: unknown;
  pendingUpdate?: { billingPeriod?: unknown; items?: unknown } | null;
} | null;

const INTERVALS: Record<string, StoreBilling["interval"]> = { EVERY_30_DAYS: "month", ANNUAL: "year" };

const money = (value: unknown): number | null => {
  if (typeof value === "number") return Number.isFinite(value) && Math.abs(value) <= MAX_AMOUNT ? value : null;
  if (typeof value !== "string" || !DECIMAL.test(value)) return null;
  const amount = Number(value);
  return Math.abs(amount) <= MAX_AMOUNT ? amount : null;
};

const isoOrNull = (value: unknown): string | null => {
  if (typeof value !== "string") return null;
  const at = Date.parse(value);
  return Number.isNaN(at) ? null : new Date(at).toISOString();
};

/**
 * What one billing cycle of these items charges: after discounts, or the
 * list price with `discounts: false`. Null when it cannot be told: an item
 * whose price is not a flat rate (usage is billed apart and not known
 * ahead), currencies that differ, an unreadable amount, or a discount
 * Shopify does not say still applies.
 */
export function cyclePrice(items: unknown, { discounts = true }: { discounts?: boolean } = {}): Money | null {
  if (!Array.isArray(items) || !items.length) return null;
  let total = 0;
  let currency: string | null | undefined;
  for (const item of items as Item[]) {
    const price = item?.price;
    if (price?.__typename !== "FlatRatePrice" || typeof price.currency !== "string") return null;
    if (currency !== undefined && currency !== price.currency) return null;
    currency = price.currency;
    let amount = money(price.amount);
    if (amount === null) return null;

    const discount = discounts ? item.discount : null;
    if (discount) {
      /* A blank original count means the discount never ends (Shopify's
         words); otherwise it applies while cycles remain. A limited
         discount without a remaining count cannot be placed. */
      const remaining = discount.remainingDiscountCycles;
      const applies =
        discount.originalDiscountCycles == null ? true : typeof remaining === "number" ? remaining > 0 : null;
      if (applies === null) return null;
      if (applies) {
        const off = money(discount.amount);
        const percentage = typeof discount.percentage === "number" && Number.isFinite(discount.percentage) ? discount.percentage : null;
        if (off !== null) amount -= off;
        else if (percentage !== null && percentage >= 0 && percentage <= 100) amount *= 1 - percentage / 100;
        else return null;
        amount = Math.max(0, amount);
      }
    }
    total += amount;
  }
  return { amount: Math.round(total * 100) / 100, currency: currency ?? null };
}

/** The unread state: the plan could not be read. */
export const UNKNOWN_PLAN: StoreBilling = {
  state: "unknown",
  plan: null,
  price: null,
  interval: null,
  trialEndsAt: null,
  nextChargeAt: null,
  nextChargeAmount: null,
  cancelled: false,
  endsAt: null,
};

const NO_PLAN: StoreBilling = { ...UNKNOWN_PLAN, state: "none" };

/**
 * Pure: a store's billing from its `activeSubscription` (null: no plan).
 * The state, plan and price are the current subscription's; only the next
 * charge looks ahead to a plan change waiting for the next cycle.
 */
export function planFromSubscription(subscription: Subscription, now = Date.now()): StoreBilling {
  if (!subscription) return NO_PLAN;
  const trialEnd = isoOrNull(subscription.trialEndsAt);
  const inTrial = trialEnd !== null && Date.parse(trialEnd) > now;
  const periodEnd = inTrial ? trialEnd : isoOrNull(subscription.currentBillingCycle?.endTime);
  const cancelled = subscription.cancelAtEndOfCycle === true;

  const price = cyclePrice(subscription.items, { discounts: false });
  const free = price?.amount === 0;
  const next = subscription.pendingUpdate ?? subscription;
  const nextAmount = cancelled ? null : cyclePrice(next.items);
  /* A free plan with nothing paid ahead is never charged. A paid plan keeps
     its renewal date even when a discount or a change makes it $0. */
  const charged = !cancelled && !(free && nextAmount?.amount === 0);

  const firstItem = Array.isArray(subscription.items) ? (subscription.items[0] as Item | undefined) : undefined;
  const plan =
    typeof firstItem?.description === "string" && firstItem.description
      ? firstItem.description
      : typeof firstItem?.handle === "string" && firstItem.handle
        ? firstItem.handle
        : null;

  return {
    state: free ? "free" : inTrial ? "trial" : "paying",
    plan,
    price,
    interval: INTERVALS[String(subscription.billingPeriod)] ?? null,
    trialEndsAt: inTrial ? trialEnd : null,
    nextChargeAt: charged ? periodEnd : null,
    /* Kept even when nothing is charged: a known $0 tells "nothing due" from "unknown". */
    nextChargeAmount: nextAmount,
    cancelled,
    endsAt: cancelled ? periodEnd : null,
  };
}

/** One shop's plan, or why it could not be read. Never throws. */
async function lookUpPlan(
  partnerAppId: string,
  shopId: string,
  {
    config = partnerConfig(),
    fetchImpl,
    gapMs = REQUEST_GAP_MS,
    now = () => Date.now(),
    deadline,
    onSend,
  }: Options & { deadline: number | (() => number); onSend?: () => void },
): Promise<{ ok: true; plan: StoreBilling } | { ok: false; reason: string; tooLong?: boolean; cutShort?: boolean }> {
  if (typeof config === "string") return { ok: false, reason: config };
  const answer = await partnerRequest(
    config,
    PLAN_QUERY,
    { appId: `gid://shopify/App/${partnerAppId}`, shopId: `gid://shopify/Shop/${shopId}` },
    { deadline, onSend, permission: "Manage apps", fetchImpl, gapMs, now },
  );
  if (!answer.ok) return answer;
  const subscription = answer.data.activeSubscription;
  if (
    !("activeSubscription" in answer.data) ||
    (subscription !== null && (typeof subscription !== "object" || Array.isArray(subscription)))
  ) {
    return { ok: false, reason: "The Partner API sent a plan this admin does not understand." };
  }
  return { ok: true, plan: planFromSubscription(subscription as Subscription, now()) };
}

/** One shop's plan. Throws nothing; `null` when it could not be read. */
export async function readPlan(...args: Parameters<typeof lookUpPlan>): Promise<StoreBilling | null> {
  const result = await lookUpPlan(...args);
  return result.ok ? result.plan : null;
}

export type Plans =
  | { status: "off" | "failed"; reason: string }
  /**
   * Every installed shop's plan (`all`), and those Shopify names by domain
   * (`byDomain`); `unknown` for any not read in time.
   */
  | { status: "ok"; all: { domain: string | null; plan: StoreBilling }[]; byDomain: Map<string, StoreBilling> };

type Kept<T> = { settled: boolean; value: Promise<T>; good?: { at: number; value: T } };

/**
 * Shares a read: one still running is joined, a good result (`keep`)
 * reused for `reuseMs`. A failed read (or one that threw) is never reused:
 * the next call reads again.
 */
function shared<T>(
  cache: Map<string, Kept<T>>,
  key: string,
  reuseMs: number,
  read: () => Promise<T>,
  keep: (value: T) => boolean,
  failed: T,
): Promise<T> {
  const kept = cache.get(key);
  if (kept && !kept.settled) return kept.value;
  if (kept?.good && Date.now() - kept.good.at < reuseMs) return Promise.resolve(kept.good.value);

  const entry: Kept<T> = { settled: false, value: Promise.resolve(failed), good: kept?.good };
  entry.value = read().then(
    (value) => {
      entry.settled = true;
      if (keep(value)) entry.good = { at: Date.now(), value };
      return value;
    },
    () => {
      entry.settled = true;
      return failed;
    },
  );
  cache.set(key, entry);
  return entry.value;
}

/**
 * Keeps refreshes that outlive the response running: on a serverless host
 * the instance may freeze once the page is sent, before a refresh lands in
 * the cache. Outside a request (scripts, checks) they simply run on.
 */
function keepAlive(reads: Promise<unknown>[]) {
  if (!reads.length) return;
  try {
    after(() => Promise.allSettled(reads).then(() => undefined));
  } catch {
    /* Not in a request: nothing will freeze it. */
  }
}

const installsCache = new Map<string, Kept<Installs>>();
/* Each shop's last good plan, when Shopify was last given its full time to
   answer about it, and its lookup from joining the line until answered.
   A failed read is never kept: the shop stays due. */
type PlanEntry = {
  shopId: string;
  good?: { at: number; value: StoreBilling };
  asked?: number;
  /** When a lookup last left this server at all, even one cut short. */
  sent?: number;
  /**
   * Its lookup, from joining the line until answered. Until the request is
   * sent, `deadline` is the latest any visit waiting for it gave.
   */
  pending?: {
    deadline: number;
    sent: boolean;
    promise: Promise<StoreBilling | null>;
    resolve: (value: StoreBilling | null) => void;
  };
};
const planCache = new Map<string, PlanEntry>();

/* One line of plan lookups per app and token, shared by every visit, so an
   overlapping visit extends the deadline of shops still waiting instead of
   inheriting an earlier visit's. */
type PlanLine = { partnerAppId: string; config: PartnerConfig; waiting: Set<PlanEntry>; readers: number };
const planLines = new Map<string, PlanLine>();
/* Lookups in flight at once per line; the token's pacing still spaces them. */
const PLAN_READERS = 4;

/**
 * Next in line: shops with nothing usable on record first, then the rest;
 * within each, the longest since Shopify was last given its full time on
 * them (never first). A lookup never sent, or cut off by a visit's deadline
 * before Shopify's own timeout, does not count, so a shop a visit ran out
 * of time for goes ahead of retries next time; among those, the one sent
 * longest ago (never first).
 */
function nextInLine(line: PlanLine): PlanEntry | undefined {
  const now = Date.now();
  const rank = (entry: PlanEntry) => [
    entry.good && now - entry.good.at < STALE_MS ? 1 : 0,
    entry.asked ?? -Infinity,
    entry.sent ?? -Infinity,
  ];
  const before = (a: number[], b: number[]) => {
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i];
    return false;
  };
  let best: PlanEntry | undefined;
  for (const entry of line.waiting) if (!best || before(rank(entry), rank(best))) best = entry;
  if (best) line.waiting.delete(best);
  return best;
}

/** One reader of a line: takes shops in order until the line is empty. Never throws. */
async function readLine(line: PlanLine) {
  try {
    for (let entry = nextInLine(line); entry; entry = nextInLine(line)) {
      const pending = entry.pending!;
      let value: StoreBilling | null = null;
      try {
        if (Date.now() < pending.deadline) {
          const lookup = await lookUpPlan(line.partnerAppId, entry.shopId, {
            config: line.config,
            deadline: () => pending.deadline,
            onSend: () => (pending.sent = true),
          });
          if (lookup.ok || !lookup.tooLong) entry.sent = Date.now();
          if (lookup.ok || !(lookup.tooLong || lookup.cutShort)) entry.asked = Date.now();
          if (lookup.ok) value = lookup.plan;
        }
      } catch {
        /* lookUpPlan never throws; a failure is simply not kept. */
      }
      if (value) entry.good = { at: Date.now(), value };
      entry.pending = undefined;
      pending.resolve(value);
    }
  } finally {
    line.readers--;
  }
}

/* Keyed per app id and per token, so a new token or app id is read afresh. */
const cacheKey = (partnerAppId: string, config: PartnerConfig) => `${partnerAppId}\n${config.partnerId}\n${config.token}`;

/**
 * Which shops have the app installed now. `fresh` (the settings check)
 * reads again unless a read finished moments ago. Never throws.
 */
export function loadInstalls(app: AppRow, { fresh = false }: { fresh?: boolean } = {}): Promise<Installs> {
  if (!app.partnerAppId) return Promise.resolve({ status: "off", reason: "No Shopify Partner app ID in this app's settings." });
  const config = partnerConfig();
  if (typeof config === "string") return Promise.resolve({ status: "off", reason: config });
  const partnerAppId = app.partnerAppId;
  return shared(
    installsCache,
    cacheKey(partnerAppId, config),
    fresh ? FRESH_REUSE_MS : INSTALLS_REUSE_MS,
    () => readInstalls(partnerAppId, { config }),
    (value) => value.status === "ok",
    { status: "failed", reason: "Reading the installs failed unexpectedly." },
  );
}

/**
 * The plan of every shop that has the app installed. `off` when the app
 * has no Partner app id or this site no Partner API client. Never throws.
 */
export async function loadPlans(app: AppRow, { skip = new Set<string>() }: { skip?: Set<string> } = {}): Promise<Plans> {
  const installs = await loadInstalls(app);
  if (installs.status !== "ok") return installs;
  const config = partnerConfig();
  if (typeof config === "string" || !app.partnerAppId) return { status: "off", reason: "Partner API not set up." };
  const partnerAppId = app.partnerAppId;
  const key = cacheKey(partnerAppId, config);

  const start = Date.now();
  const deadline = start + DEADLINE_MS;
  let line = planLines.get(key);
  if (!line) planLines.set(key, (line = { partnerAppId, config, waiting: new Set(), readers: 0 }));

  /* A shop hidden since it joined the line leaves it, unless already
     taken by a reader: it would take a lookup a tracked shop needs. Any
     visit still waiting for it gets no plan. */
  for (const shop of installs.shops) {
    if (!shop.domain || !skip.has(shop.domain)) continue;
    const entry = planCache.get(`${key}\n${shop.id}`);
    if (!entry?.pending || !line.waiting.delete(entry)) continue;
    const { resolve } = entry.pending;
    entry.pending = undefined;
    resolve(null);
  }

  /* Every shop past REUSE_MS is put in the app's line, or, if already in it,
     given this visit's deadline when that is later. One already sent is
     joined as it is. */
  const waits: Promise<StoreBilling | null>[] = [];
  /* Shops at `skip` (stores taken out of tracking) are not looked up, so
     they never take the lookup time tracked stores need. */
  const shops = installs.shops.filter((shop) => !shop.domain || !skip.has(shop.domain)).map((shop) => {
    const cacheId = `${key}\n${shop.id}`;
    let entry = planCache.get(cacheId);
    if (!entry) planCache.set(cacheId, (entry = { shopId: shop.id }));
    let wait: Promise<StoreBilling | null> | undefined;
    if (entry.good && start - entry.good.at < REUSE_MS) wait = undefined;
    else if (entry.pending) {
      if (!entry.pending.sent) entry.pending.deadline = Math.max(entry.pending.deadline, deadline);
      wait = entry.pending.promise;
    } else {
      let resolve!: (value: StoreBilling | null) => void;
      const promise = new Promise<StoreBilling | null>((done) => (resolve = done));
      entry.pending = { deadline, sent: false, promise, resolve };
      line.waiting.add(entry);
      wait = promise;
    }
    if (wait) waits.push(wait);
    return { domain: shop.domain, entry, wait };
  });
  while (line.readers < PLAN_READERS && line.waiting.size) {
    line.readers++;
    void readLine(line);
  }
  keepAlive(waits);

  /* A shop with a good read in the last STALE_MS is answered at once; the
     page waits only for shops with nothing usable on record, and no longer
     than its own deadline. */
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeUp = new Promise<null>((done) => (timer = setTimeout(() => done(null), Math.max(0, deadline - Date.now()))));
  const entries = await Promise.all(
    shops.map(async ({ domain, entry, wait }) => {
      const good = entry.good && start - entry.good.at < STALE_MS ? entry.good.value : null;
      const plan = good ?? (wait ? await Promise.race([wait, timeUp]) : null);
      return [domain, plan ?? UNKNOWN_PLAN] as const;
    }),
  );
  clearTimeout(timer);
  return {
    status: "ok",
    all: entries.map(([domain, plan]) => ({ domain, plan })),
    byDomain: new Map(entries.flatMap(([domain, plan]) => (domain ? [[domain, plan] as const] : []))),
  };
}

/**
 * The settings check: the install history, then one plan lookup, both
 * fresh, since each needs the token's Manage apps permission and either
 * can fail alone. Never throws.
 */
export async function checkPlans(app: AppRow): Promise<
  { status: "off" | "failed" | "busy"; reason: string } | { status: "ok"; installed: number; checked: boolean }
> {
  const installs = await loadInstalls(app, { fresh: true });
  if (installs.status === "failed" && installs.busy) return { status: "busy", reason: installs.reason };
  if (installs.status !== "ok") return { status: installs.status, reason: installs.reason };
  const config = partnerConfig();
  /* A sample of up to three shops, those Shopify names first: one shop can
     fail on its own (a closed store), which says nothing about the token. */
  const sample = [...installs.shops].sort((a, b) => Number(a.domain === null) - Number(b.domain === null)).slice(0, 3);
  if (typeof config === "string" || !app.partnerAppId || !sample.length) {
    return { status: "ok", installed: installs.shops.length, checked: false };
  }
  let reason = "";
  let tried = 0;
  for (const shop of sample) {
    /* Each lookup gets its own time, so a slow store does not cost the others their turn. */
    const lookup = await lookUpPlan(app.partnerAppId, shop.id, { config, deadline: Date.now() + 8_000 });
    if (lookup.ok) return { status: "ok", installed: installs.shops.length, checked: true };
    /* Never sent: other plan reads on this server held every turn. That says nothing about the token. */
    if (lookup.tooLong) continue;
    tried += 1;
    reason = lookup.reason;
  }
  if (!tried) {
    return { status: "busy", reason: "This server was busy reading plans, so no lookup could be sent. Open this page again in a minute." };
  }
  return {
    status: "failed",
    reason: `The install history reads, but plan lookups failed for ${tried === 1 ? "the one store asked" : `all ${tried} stores asked`}. ${reason}`,
  };
}

/**
 * What the app-wide figures count: every installed shop Shopify lists
 * (`plans`), whether or not the app's store list has it yet, and how many
 * active Shopify stores the app lists that Shopify's install list does not
 * name (`unlisted`): a newer install, or a shop whose domain Shopify hides.
 * The two are kept apart because such a store may be one of the plans
 * already counted. Null when plans are off; without plans, the listed
 * stores' (unread) billing.
 */
export function plansForSummary(stores: AppStore[], plans: Plans): { plans: StoreBilling[]; unlisted: number } | null {
  if (plans.status === "off") return null;
  const listed = withPlans(stores, plans).flatMap((store) => (store.billing ? [store] : []));
  if (plans.status !== "ok") return { plans: listed.map((store) => store.billing!), unlisted: 0 };
  const unlisted = listed.filter((store) => store.status === "active" && !plans.byDomain.has(store.domain.toLowerCase())).length;
  return { plans: plans.all.map(({ plan }) => plan), unlisted };
}

/** The plans without the shops at these domains (stores taken out of tracking), for the app's figures. */
export function plansWithout(plans: Plans, domains: Set<string>): Plans {
  if (plans.status !== "ok" || !domains.size) return plans;
  return {
    ...plans,
    all: plans.all.filter(({ domain }) => !domain || !domains.has(domain)),
    byDomain: new Map([...plans.byDomain].filter(([domain]) => !domains.has(domain))),
  };
}

/**
 * The app's stores with their plans filled in. Only Shopify stores under
 * their myshopify.com domain can be matched; other stores carry no billing.
 * A store missing from the install history has no plan when the app also
 * lists it as uninstalled (Shopify cancels the plan on uninstall), and is
 * unread when the app lists it as active: an install newer than the
 * history this admin holds. Without plans every Shopify store shows as
 * unread, never as "no plan"; an app with no Partner app id shows none.
 */
export function withPlans(stores: AppStore[], plans: Plans): AppStore[] {
  if (plans.status === "off") return stores;
  return stores.map((store) => {
    const domain = store.domain.toLowerCase();
    if (store.platform !== "shopify" || !SHOP_DOMAIN.test(domain)) return store;
    if (plans.status !== "ok") return { ...store, billing: UNKNOWN_PLAN };
    return {
      ...store,
      billing: plans.byDomain.get(domain) ?? (store.status === "active" ? UNKNOWN_PLAN : NO_PLAN),
    };
  });
}
