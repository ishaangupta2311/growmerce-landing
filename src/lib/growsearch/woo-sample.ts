import "server-only";
import { billingEnabled, type Account, type Offer, type Store } from "./woocommerce";

/**
 * Sample WooCommerce billing for previews and local builds that have no
 * billing service, so the plan and account layouts can be reviewed there.
 *
 * Never on Vercel production, and never next to a real service: a deployment
 * with billing configured always shows the service's own data. Every action
 * on /woocommerce refuses to run while billing is off, so nothing submitted
 * against a sample sends an email, opens PayPal or issues a key.
 */
export function wooSamples() {
  return process.env.VERCEL_ENV !== "production" && !billingEnabled();
}

/* The six plans the service offered on 15 December 2026. Samples only: real
   prices always come from the service. */
export const SAMPLE_OFFERS: Offer[] = [
  { code: "basic-monthly", interval: "monthly", name: "Beacon", monthlyLimit: 1000, amount: 4900 },
  { code: "basic-yearly", interval: "yearly", name: "Beacon", monthlyLimit: 1000, amount: 49900 },
  { code: "plus-monthly", interval: "monthly", name: "Compass", monthlyLimit: 3000, amount: 9900 },
  { code: "plus-yearly", interval: "yearly", name: "Compass", monthlyLimit: 3000, amount: 109900 },
  { code: "pro-monthly", interval: "monthly", name: "Atlas", monthlyLimit: 5000, amount: 19900 },
  { code: "pro-yearly", interval: "yearly", name: "Atlas", monthlyLimit: 5000, amount: 219900 },
];

const DAY = 86_400_000;

function stores(): Store[] {
  return [
    {
      id: "sample-active",
      siteUrl: "https://shop.example.com",
      plan: "plus-monthly",
      amount: 9900,
      monthlyLimit: 3000,
      used: 1240,
      connected: true,
      status: "ACTIVE",
      issued: true,
      active: true,
      paidUntil: new Date(Date.now() + 20 * DAY).toISOString(),
      version: "1.2.1",
      resume: false,
      cancelable: true,
    },
    {
      id: "sample-saved",
      siteUrl: "https://studio.example.com/shop",
      plan: "basic-yearly",
      amount: 49900,
      monthlyLimit: 1000,
      used: 0,
      connected: false,
      status: "APPROVAL_PENDING",
      issued: false,
      active: false,
      paidUntil: null,
      version: "1.2.1",
      resume: true,
      cancelable: false,
    },
  ];
}

/** The views a reviewer can open with `/woocommerce?sample=…`. */
export const SAMPLE_VIEWS = ["signed-out", "new", "stores", "unavailable"] as const;
export type SampleView = (typeof SAMPLE_VIEWS)[number];

export function sampleAccount(view: string | undefined): {
  view: SampleView;
  email: string | null;
  account: Account | null;
} {
  const v = (SAMPLE_VIEWS as readonly string[]).includes(view ?? "") ? (view as SampleView) : "signed-out";
  const email = v === "new" || v === "stores" ? "you@yourstore.example" : null;
  if (v === "unavailable") return { view: v, email: null, account: null };
  return {
    view: v,
    email,
    account: { mode: "sandbox", offers: SAMPLE_OFFERS, stores: v === "stores" ? stores() : [] },
  };
}
