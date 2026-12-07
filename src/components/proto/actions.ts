"use client";

/**
 * The prototypes' forms, wired to the same endpoints as the live site, with
 * no UI of their own. Each prototype draws its own fields and calls these.
 *
 * Every call here writes to the real database (leads, contact messages).
 * When testing, use an `@example.invalid` address and clean up afterwards.
 */

import { isPhone } from "@/lib/phone";
import type { TrialLeadResponse } from "@/lib/preview/types";
import { normaliseStoreInput } from "@/lib/store-domain";
import { timeoutSignal } from "@/app/try/components/net";
import {
  DEMO_STORE_ENTRANCE,
  DEMO_STORE_PASSWORD,
  PLAN_BUY_URL,
  SHOPIFY_APP_LISTING,
} from "@/lib/site-urls";

export { DEMO_STORE_ENTRANCE, DEMO_STORE_PASSWORD, PLAN_BUY_URL, SHOPIFY_APP_LISTING };

/** The server's own email check, so the visitor sees our sentence, not a 400. */
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** The server's own domain rule; anything this accepts, the API accepts. */
export const storeHost = (input: string) => normaliseStoreInput(input);

/**
 * "See demo": record the email, then hand over the demo store password. A
 * failed request never keeps the demo shut — that is our problem, not theirs.
 */
export async function requestDemoAccess(email: string, source: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const value = email.trim();
  if (!EMAIL.test(value)) return { ok: false, error: "That address looks incomplete. Check it and try again." };
  try {
    await fetch("/api/trial-lead", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: value, source }),
      signal: timeoutSignal(6000),
    });
  } catch {
    /* Deliberately ignored, as on the live site. */
  }
  return { ok: true };
}

export type TrialResult =
  | { ok: true; previewUrl: string }
  | { ok: false; field?: "store" | "email"; error: string };

/**
 * "See it on your store": validate, record the lead, and return the address of
 * the live preview page (`/try/preview`), which draws Growsearch on the
 * visitor's own storefront. Navigate there on success.
 */
export async function startStorePreview(store: string, email: string, source: string): Promise<TrialResult> {
  const host = storeHost(store);
  if (!host) return { ok: false, field: "store", error: "That doesn't look like a domain. Try something like yourstore.com." };
  const address = email.trim();
  if (!EMAIL.test(address)) return { ok: false, field: "email", error: "That address looks incomplete. Check it and try again." };

  const to = (token?: string) => `/try/preview?store=${encodeURIComponent(host)}${token ? `&t=${encodeURIComponent(token)}` : ""}`;
  try {
    const res = await fetch("/api/trial-lead", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: address, source, store: host }),
      signal: timeoutSignal(6000),
    });
    const data = (await res.json()) as TrialLeadResponse;
    if (data.ok) return { ok: true, previewUrl: to(data.token) };
    if (data.error === "rate_limited") return { ok: false, error: "You've tried a few times. Give it a minute and we'll pick this back up." };
    if (data.error === "invalid_store") return { ok: false, field: "store", error: "We couldn't use that domain. Check it and try again." };
    if (data.error === "invalid_email") return { ok: false, field: "email", error: "That address looks incomplete. Check it and try again." };
  } catch {
    /* Never strand the visitor on a spinner: the preview page has its own
       "couldn't verify" state with the demo store on it. */
  }
  return { ok: true, previewUrl: to() };
}

export const CONTACT_TOPICS = [
  "Growsearch or product questions",
  "Request a demo",
  "Existing customer support",
  "Partnership inquiry",
  "Something else",
] as const;

export type ContactInput = {
  name: string;
  /** Required by /api/contact since the lead fields (migrations/0013); optional here for the older prototypes' forms, which do not ask. */
  company?: string;
  email: string;
  phone?: string;
  store?: string;
  topic: (typeof CONTACT_TOPICS)[number];
  message: string;
  /** Honeypot: leave empty. Render it hidden; bots fill it. */
  website?: string;
};

export async function sendContact(input: ContactInput): Promise<{ ok: true } | { ok: false; field?: keyof ContactInput; error: string }> {
  if (!input.name.trim()) return { ok: false, field: "name", error: "Tell us what to call you." };
  if (!input.company?.trim()) return { ok: false, field: "company", error: "Please enter your company name." };
  if (!EMAIL.test(input.email.trim())) return { ok: false, field: "email", error: "That address looks incomplete. Check it and try again." };
  if (!isPhone(input.phone ?? "")) return { ok: false, field: "phone", error: "Enter a valid phone number." };
  if (input.store && !storeHost(input.store)) return { ok: false, field: "store", error: "That doesn't look like a domain. Try something like yourstore.com." };
  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...input, email: input.email.trim() }),
      signal: timeoutSignal(8000),
    });
    const data = (await res.json()) as { ok: boolean; error?: string };
    if (data.ok) return { ok: true };
    if (data.error === "rate_limited") return { ok: false, error: "You've sent a few already. Give it a minute." };
    // The server re-checks every field; say which one it refused.
    const fields: Record<string, [keyof ContactInput, string]> = {
      invalid_name: ["name", "Tell us what to call you."],
      invalid_company: ["company", "Please enter your company name."],
      invalid_email: ["email", "That address looks incomplete. Check it and try again."],
      invalid_phone: ["phone", "Enter a valid phone number."],
      invalid_store: ["store", "We couldn't use that domain. Check it and try again."],
      invalid_message: ["message", "A line or two is plenty (under 5,000 characters)."],
    };
    const f = data.error ? fields[data.error] : undefined;
    if (f) return { ok: false, field: f[0], error: f[1] };
    return { ok: false, error: "That didn't go through. Email hello@growmerce.ai and we'll pick it up." };
  } catch {
    return { ok: false, error: "That didn't go through. Email hello@growmerce.ai and we'll pick it up." };
  }
}
