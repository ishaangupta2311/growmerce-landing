import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import { billing, approvalUrl, serviceOrigin } from "../src/lib/growsearch/woocommerce";
import { safeNext } from "../src/lib/supabase/safe-next";
import { renderAuthEmail } from "../src/lib/email/auth-email";
import { offerForInterval } from "../src/app/(site)/woocommerce/plan-selection";

const checkoutOffers = [
  { code: "beacon-monthly", name: "Beacon", interval: "monthly" as const, amount: 4900, monthlyLimit: 5000 },
  { code: "compass-monthly", name: "Compass", interval: "monthly" as const, amount: 9900, monthlyLimit: 20000 },
  { code: "atlas-monthly", name: "Atlas", interval: "monthly" as const, amount: 19900, monthlyLimit: 50000 },
  { code: "beacon-yearly", name: "Beacon", interval: "yearly" as const, amount: 49900, monthlyLimit: 5000 },
  { code: "compass-yearly", name: "Compass", interval: "yearly" as const, amount: 109900, monthlyLimit: 20000 },
  { code: "atlas-yearly", name: "Atlas", interval: "yearly" as const, amount: 219900, monthlyLimit: 50000 },
];

test("Checkout keeps the selected tier when switching billing intervals", () => {
  const monthly = offerForInterval(checkoutOffers, "monthly", "Compass");
  const yearly = offerForInterval(checkoutOffers, "yearly", monthly.name);
  const backToMonthly = offerForInterval(checkoutOffers, "monthly", yearly.name);
  assert.equal(monthly.code, "compass-monthly");
  assert.equal(yearly.code, "compass-yearly");
  assert.equal(backToMonthly.code, "compass-monthly");
  assert.equal(yearly.amount, 109900);
  assert.equal(yearly.monthlyLimit, 20000);
});

test("Only the exact merchant path is added to the sign-in allowlist", () => {
  assert.equal(safeNext("/woocommerce"), "/woocommerce");
  for (const path of [
    "/woocommerce.evil",
    "//woocommerce",
    "/woocommerce/elsewhere",
    "https://evil.example",
  ])
    assert.equal(safeNext(path, "/fallback"), "/fallback");
});
test("WooCommerce signups receive a sign-in message and keep their return path", () => {
  const message = {
    action: "signup" as const,
    to: "test@example.com",
    name: null,
    kind: null,
    tokenHash: "test",
    siteUrl: "https://www.growmerce.ai",
    redirectTo: "https://www.growmerce.ai/affiliates/auth/callback?next=/woocommerce",
  };
  const email = renderAuthEmail(message);
  assert.match(email!.subject, /sign-in/i);
  assert.match(email!.html, /next=%2Fwoocommerce/);
  assert.match(renderAuthEmail({ ...message, redirectTo: null })!.subject, /application/i);
});
test("Approval uses PayPal and the service is an HTTPS origin", () => {
  for (const [environment, host, wrongHost] of [
    ["preview", "www.sandbox.paypal.com", "www.paypal.com"],
    ["production", "www.paypal.com", "www.sandbox.paypal.com"],
  ]) {
    process.env.VERCEL_ENV = environment;
    assert.throws(() => approvalUrl("https://" + wrongHost + "/subscriptions?token=x"));
    const valid = "https://" + host + "/subscriptions?token=x";
    assert.equal(approvalUrl(valid), valid);
  }
  for (const bad of [
    "http://www.paypal.com",
    "https://www.paypal.com.evil.example",
    "https://evil.example@www.paypal.com",
  ])
    assert.throws(() => approvalUrl(bad));
  process.env.GROWSEARCH_APP_URL = "http://unsafe.example";
  assert.throws(() => serviceOrigin());
});
test("The bridge signs exact paths and server-derived owner IDs, never caching keys", async (t) => {
  const secret = randomUUID();
  process.env.VERCEL_ENV = "preview";
  process.env.WOOCOMMERCE_BILLING_SECRET = secret;
  process.env.GROWSEARCH_APP_URL = "https://service.example/";
  t.mock.method(globalThis, "fetch", async (url: string, options: RequestInit) => {
    assert.equal(url, "https://service.example/api/woo-billing/key");
    assert.equal(options.cache, "no-store");
    assert.equal(options.redirect, "error");
    const headers = new Headers(options.headers);
    const timestamp = headers.get("x-growmerce-timestamp");
    const raw = String(options.body);
    assert.equal(JSON.parse(raw).ownerId, "session-owner");
    assert.equal(JSON.parse(raw).expectedMode, "sandbox");
    const expected = createHmac("sha256", secret)
      .update(timestamp + "./api/woo-billing/key." + raw)
      .digest("hex");
    assert.equal(headers.get("x-growmerce-signature"), "sha256=" + expected);
    return Response.json({ key: "test" });
  });
  await assert.rejects(billing("key", null));
  assert.deepEqual(await billing("key", "session-owner", { ownerId: "forged", id: "store", expectedMode: "live" }), {
    key: "test",
  });
});

test("The merchant download is the packaged release", async () => {
  const { readFile } = await import("node:fs/promises");
  const { createHash } = await import("node:crypto");
  const release = JSON.parse(await readFile("src/lib/growsearch/plugin.json", "utf8"));
  assert.match(release.version, /^\d+\.\d+\.\d+$/);
  const zip = await readFile(`public/downloads/growsearch-${release.version}.zip`);
  assert.equal(createHash("sha256").update(zip).digest("hex"), release.sha256);
  assert.equal(zip.readUInt32LE(0), 0x04034b50);
});

test("The private release probe checks signup without sending mail or exposing keys", async (t) => {
  const { POST } = await import("../src/app/api/woocommerce/readiness/route");
  const secret = randomUUID();
  Object.assign(process.env, {
    VERCEL_ENV: "preview",
    GROWSEARCH_APP_URL: "https://service.example",
    WOOCOMMERCE_SITE_ORIGIN: "https://site.example",
    WOOCOMMERCE_BILLING_SECRET: secret,
    NEXT_PUBLIC_SUPABASE_URL: "https://auth.example",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "test",
  });
  let calls = 0;
  t.mock.method(globalThis, "fetch", async (url: URL) => {
    assert.equal(String(url), "https://auth.example/auth/v1/settings");
    calls++;
    return Response.json({ external: { email: true }, disable_signup: false });
  });
  const probe = (time: number, key: string = secret) => {
    const signature = createHmac("sha256", key).update(time + "./api/woocommerce/readiness.").digest("hex");
    return POST(new Request("https://site.example/api/woocommerce/readiness", {
      method: "POST",
      headers: { "x-growmerce-timestamp": String(time), "x-growmerce-signature": "sha256=" + signature },
    }));
  };
  assert.equal((await probe(Date.now(), "wrong")).status, 401);
  assert.equal((await probe(Date.now() - 310000)).status, 401);
  assert.equal(calls, 0);
  const result = await probe(Date.now());
  assert.equal(result.headers.get("cache-control"), "no-store");
  assert.deepEqual(await result.json(), {
    email: true, mode: "sandbox", service: "https://service.example", site: "https://site.example",
  });
  assert.equal(calls, 1);
});
