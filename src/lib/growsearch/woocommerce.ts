import "server-only";
import { createHmac } from "node:crypto";
import { supabaseEnv } from "@/lib/supabase/env";

export type Offer = {
  code: string;
  name: string;
  interval: "monthly" | "yearly";
  amount: number;
  monthlyLimit: number;
};
export type Store = {
  id: string;
  siteUrl: string;
  plan: string;
  amount: number;
  monthlyLimit: number;
  used: number;
  connected: boolean;
  status: string;
  issued: boolean;
  active: boolean;
  paidUntil: string | null;
  version: string;
  resume: boolean;
  cancelable: boolean;
};
export type Account = { mode: "sandbox" | "live"; offers: Offer[]; stores: Store[] };
type Operations = {
  account: Account;
  checkout: { url: string };
  cancel: { ok: true };
  key: { key: string };
};

export function billingMode() {
  return process.env.VERCEL_ENV === "production" ? "live" : "sandbox";
}

export function billingEnabled() {
  return Boolean(supabaseEnv() && (process.env.WOOCOMMERCE_BILLING_SECRET?.trim().length ?? 0) >= 32);
}

export function serviceOrigin() {
  const url = new URL(
    process.env.GROWSEARCH_APP_URL?.trim() || "https://smart-search-gsog.onrender.com",
  );
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  )
    throw new Error("Invalid Growsearch origin");
  return url.origin;
}

export class BillingError extends Error {
  constructor(public status: number) {
    super("Billing unavailable");
  }
}

// Only Server Components and Server Actions call this bridge. Never forward form
// fields wholesale or accept an account identifier supplied by a browser.
export async function billing<T extends keyof Operations>(
  operation: T,
  ownerId: string | null,
  fields: Record<string, string | boolean> = {},
): Promise<Operations[T]> {
  const secret = process.env.WOOCOMMERCE_BILLING_SECRET?.trim();
  if (!secret || secret.length < 32 || (!ownerId && operation !== "account"))
    throw new BillingError(401);
  const path = "/api/woo-billing/" + operation;
  const timestamp = String(Date.now());
  // Pass the expected environment under the signature. A preview must never
  // be able to open a live PayPal approval or manage a production account.
  const expectedMode = billingMode();
  const body = JSON.stringify({ ...fields, ownerId, expectedMode });
  const signature = createHmac("sha256", secret).update(`${timestamp}.${path}.${body}`).digest("hex");
  const response = await fetch(serviceOrigin() + path, {
    method: "POST",
    body,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(60000),
    headers: {
      "Content-Type": "application/json",
      "x-growmerce-timestamp": timestamp,
      "x-growmerce-signature": "sha256=" + signature,
    },
  });
  if (!response.ok) throw new BillingError(response.status);
  return response.json();
}

export function approvalUrl(raw: string) {
  const url = new URL(raw);
  const expected = billingMode() === "live" ? "https://www.paypal.com" : "https://www.sandbox.paypal.com";
  if (url.username || url.password || url.origin !== expected)
    throw new BillingError(502);
  return url.href;
}
