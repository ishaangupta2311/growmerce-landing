import "server-only";

/**
 * The organisation's Shopify Partner API client, shared by every app: the
 * charges (charges.ts) and each store's plan (plans.ts) are read with it.
 * SHOPIFY_PARTNER_ID and SHOPIFY_PARTNER_API_TOKEN are set once on this
 * site; the token needs the View financials (charges) and Manage apps
 * (plans) permissions.
 */

/** Partner API version; Shopify supports each for a year. */
export const API_VERSION = "2026-10";
const REQUEST_TIMEOUT_MS = 15_000;
/** Shopify allows 4 requests a second per client; this keeps under it. */
export const REQUEST_GAP_MS = 300;

export type PartnerConfig = { partnerId: string; token: string };

/** The organisation's Partner API client, or a sentence saying what is missing. */
export function partnerConfig(env: NodeJS.ProcessEnv = process.env): PartnerConfig | string {
  const partnerId = env.SHOPIFY_PARTNER_ID?.trim();
  const token = env.SHOPIFY_PARTNER_API_TOKEN?.trim();
  if (!partnerId || !token) return "SHOPIFY_PARTNER_ID and SHOPIFY_PARTNER_API_TOKEN are not set on this site.";
  if (!/^\d+$/.test(partnerId)) return "SHOPIFY_PARTNER_ID should be the number in the Partner Dashboard's address.";
  return { partnerId, token };
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/* The Partner API's limit is per client, shared by every read on its token.
   A request goes out only when the last one on its token went out at least
   `gapMs` before, checked at the moment it is sent, so a stalled server
   waking several waiters at once still sends them one by one (on this server
   instance; other instances keep their own, and a 429 then reads as a
   failure). */
const lastSent = new Map<string, number>();

/**
 * Waits until the token's turn could be free. Does not take it: the caller
 * takes it with `takeTurn` in the same step that sends, so nothing can run
 * between the two. False when the turn comes after `deadline`; with
 * `holdToDeadline`, only once the deadline is reached, so a caller whose
 * deadline may be extended meanwhile can look again.
 */
async function awaitTurn(token: string, gapMs: number, deadline: number, holdToDeadline: boolean): Promise<boolean> {
  for (;;) {
    const now = Date.now();
    const free = (lastSent.get(token) ?? -Infinity) + gapMs;
    if (now >= free) return true;
    if (free > deadline) {
      if (holdToDeadline && now < deadline) await wait(deadline - now);
      return false;
    }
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

export type PartnerOptions = {
  fetchImpl?: typeof fetch;
  gapMs?: number;
  /** Clock the deadline is measured on. */
  now?: () => number;
};

/**
 * `tooLong`: the deadline passed while the request waited for its turn on
 * this server, so it was never sent. `cutShort`: it was sent, but the
 * caller's deadline stopped the wait for Shopify's answer before the usual
 * timeout, so Shopify was not given its full time.
 */
export type PartnerResult =
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; reason: string; tooLong?: boolean; cutShort?: boolean };

/**
 * One paced Partner API request. `data` when Shopify answered without
 * errors; otherwise a sentence for the page. `permission` names the token
 * permission the read needs, for when Shopify refuses it. Never throws.
 */
export async function partnerRequest(
  config: PartnerConfig,
  query: string,
  variables: Record<string, unknown>,
  { deadline, onSend, permission, fetchImpl = fetch, gapMs = REQUEST_GAP_MS, now = () => Date.now() }: PartnerOptions & {
    /**
     * A time, or a function giving it: then it is read again while the
     * request waits for its turn, so a caller can extend it until the
     * moment the request is sent (`onSend`).
     */
    deadline: number | (() => number);
    onSend?: () => void;
    permission: string;
  },
): Promise<PartnerResult> {
  const extendable = typeof deadline === "function";
  const deadlineAt = () => (typeof deadline === "function" ? deadline() : deadline);
  const tooLong = { ok: false as const, reason: "Shopify's Partner API took too long.", tooLong: true };
  /* Wait for a free turn, then take it and send in one synchronous step.
     Whoever wakes first sends; the rest find it taken and wait again. */
  let left = 0;
  for (;;) {
    const at = deadlineAt();
    if (!(await awaitTurn(config.token, gapMs, Date.now() + (at - now()), extendable))) {
      if (deadlineAt() > at) continue;
      return tooLong;
    }
    left = deadlineAt() - now();
    if (left <= 0) return tooLong;
    if (takeTurn(config.token, gapMs)) break;
  }
  onSend?.();

  let body: { data?: unknown; errors?: { message?: string }[] };
  const signal = AbortSignal.timeout(Math.min(REQUEST_TIMEOUT_MS, left));
  try {
    const response = await fetchImpl(`https://partners.shopify.com/${config.partnerId}/api/${API_VERSION}/graphql.json`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-shopify-access-token": config.token },
      body: JSON.stringify({ query, variables }),
      cache: "no-store",
      signal,
    });
    if (response.status === 401 || response.status === 403) {
      return { ok: false, reason: `Shopify refused the Partner API token. It needs the ${permission} permission.` };
    }
    if (!response.ok) return { ok: false, reason: `The Partner API answered ${response.status}.` };
    body = await response.json();
  } catch {
    if (signal.aborted && left < REQUEST_TIMEOUT_MS) return { ok: false, reason: "Shopify's Partner API took too long.", cutShort: true };
    return { ok: false, reason: "The Partner API did not answer." };
  }
  if (!body || typeof body !== "object") {
    return { ok: false, reason: "The Partner API sent a reply this admin does not understand." };
  }
  if (Array.isArray(body.errors) && body.errors.length) {
    const message = String(body.errors[0]?.message ?? "").slice(0, 200);
    console.warn(`[apps] Partner API refused a read: ${message}`);
    if (/missing the following permissions/i.test(message)) {
      return { ok: false, reason: `Shopify refused the Partner API token. It needs the ${permission} permission.` };
    }
    return { ok: false, reason: `Shopify: ${message.slice(0, 160) || "the read was refused."}` };
  }
  if (!body.data || typeof body.data !== "object") {
    return { ok: false, reason: "The Partner API sent a reply this admin does not understand." };
  }
  return { ok: true, data: body.data as Record<string, unknown> };
}
