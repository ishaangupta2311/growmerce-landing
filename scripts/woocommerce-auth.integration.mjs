// Run with node --import tsx --test scripts/woocommerce-auth.integration.mjs.
// Only the disposable Docker network receives email. Never load a website .env.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { test } from "node:test";
import { setTimeout as delay } from "node:timers/promises";

const require = createRequire(import.meta.url);
const docker = (...args) => execFileSync("docker", args, { encoding: "utf8" }).trim();

async function eventually(check) {
  for (let attempt = 0; attempt < 60; attempt++) {
    const result = await check().catch(() => null);
    if (result) return result;
    await delay(500);
  }
  throw Error("Timed out waiting for the isolated sign-in fixtures");
}

test("WooCommerce email sign-in, callback, account identity, replay and sign-out", async (t) => {
  const network = "gs-auth-" + randomUUID().slice(0, 10);
  const site = "https://merchant.example";
  const callback = site + "/affiliates/auth/callback?next=/woocommerce";
  const dbPassword = randomUUID();
  const ids = [];
  docker("network", "create", network);
  t.after(() => {
    for (const id of ids.reverse()) docker("rm", "-f", "-v", id);
    docker("network", "rm", network);
  });
  function run(alias, image, vars, port) {
    const id = docker(
      "run",
      "--detach",
      "--network",
      network,
      "--network-alias",
      alias,
      ...(port ? ["-p", "127.0.0.1::" + port] : []),
      ...Object.entries(vars).flatMap(([key, value]) => ["-e", key + "=" + value]),
      image,
    );
    ids.push(id);
    return port ? "http://" + docker("port", id, port + "/tcp") : id;
  }
  const db = run("db", "postgres:17-alpine", { POSTGRES_PASSWORD: dbPassword });
  const inbox = run("inbox", "axllent/mailpit:v1.27.8", {}, 8025);
  await eventually(async () =>
    docker("exec", db, "pg_isready", "-h", "127.0.0.1", "-U", "postgres").includes(
      "accepting connections",
    ),
  );
  docker("exec", db, "psql", "-U", "postgres", "-c", "CREATE SCHEMA auth");
  const auth = run(
    "auth",
    "supabase/gotrue:v2.199.0",
    {
      GOTRUE_API_HOST: "0.0.0.0",
      GOTRUE_API_PORT: "9999",
      API_EXTERNAL_URL: "https://auth.example/auth/v1",
      GOTRUE_DB_DRIVER: "postgres",
      GOTRUE_DB_DATABASE_URL:
        "postgres://postgres:" + dbPassword + "@db:5432/postgres?sslmode=disable&search_path=auth",
      GOTRUE_SITE_URL: site,
      GOTRUE_URI_ALLOW_LIST: callback,
      GOTRUE_SMTP_MAX_FREQUENCY: "1s",
      GOTRUE_EXTERNAL_EMAIL_ENABLED: "true",
      GOTRUE_MAILER_AUTOCONFIRM: "false",
      GOTRUE_JWT_SECRET: randomUUID() + randomUUID(),
      GOTRUE_JWT_AUD: "authenticated",
      GOTRUE_SMTP_HOST: "inbox",
      GOTRUE_SMTP_PORT: "1025",
      GOTRUE_SMTP_ADMIN_EMAIL: "test@example.com",
      GOTRUE_MAILER_URLPATHS_CONFIRMATION: "/auth/v1/verify",
      GOTRUE_MAILER_URLPATHS_MAGIC_LINK: "/auth/v1/verify",
    },
    9999,
  );
  await eventually(async () => (await fetch(auth + "/health")).ok);
  Object.assign(process.env, {
    NEXT_PUBLIC_SUPABASE_URL: auth,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-anon",
    VERCEL_ENV: "preview",
    WOOCOMMERCE_SITE_ORIGIN: site,
    WOOCOMMERCE_BILLING_SECRET: randomUUID(),
    GROWSEARCH_APP_URL: "https://billing.example",
  });

  // Exercise the actual actions and callback with an in-memory Next request cookie jar.
  const jar = new Map();
  const serverOnly = require.resolve("server-only");
  require.cache[serverOnly] = { exports: {} };
  t.after(() => {
    delete require.cache[serverOnly];
  });
  t.mock.method(require("next/headers"), "cookies", async () => ({
    getAll: () => Array.from(jar, ([name, value]) => ({ name, value })),
    set: (name, value) => (value ? jar.set(name, value) : jar.delete(name)),
  }));
  const request = globalThis.fetch;
  let checkoutOwner;
  t.mock.method(globalThis, "fetch", async (url, init) => {
    const target = new URL(url);
    if (target.origin === "https://billing.example" && target.pathname === "/api/woo-billing/checkout") {
      const body = JSON.parse(init.body);
      assert.equal(body.expectedMode, "sandbox");
      checkoutOwner = body.ownerId;
      return Response.json({ url: "https://www.sandbox.paypal.com/subscriptions" });
    }
    assert.equal(target.origin, auth);
    // Supabase's hosted API gateway removes this prefix before GoTrue.
    target.pathname = target.pathname.replace(/^\/auth\/v1\//, "/");
    return request(target, { ...init, redirect: "manual" });
  });
  const actions = require("../src/app/(site)/woocommerce/actions.ts");
  const { currentUser } = require("../src/lib/supabase/server.ts");
  const { GET } = require("../src/app/affiliates/auth/callback/route.ts");
  const form = new FormData();
  form.set("email", "merchant@example.com");
  form.set("ownerId", "untrusted-browser-value");
  form.set("siteUrl", "https://example.test");
  form.set("plan", "basic-monthly");
  const redirects = (task, target) =>
    assert.rejects(
      task,
      (error) => error.digest?.startsWith("NEXT_REDIRECT;") && error.digest.split(";")[2] === target,
    );
  await redirects(actions.checkout(form), "/woocommerce?notice=expired");
  await redirects(actions.signIn(form), "/woocommerce?notice=sent");
  assert.equal(await currentUser(), null);
  const message = await eventually(
    async () => (await (await request(inbox + "/api/v1/messages")).json()).messages[0],
  );
  const mail = await (await request(inbox + "/api/v1/message/" + message.ID)).json();
  const verify = new URL(mail.HTML.match(/href="([^"]+)"/)[1].replaceAll("&amp;", "&"));
  assert.equal(verify.searchParams.get("redirect_to"), callback);
  const verification = await request(auth + "/verify" + verify.search, { redirect: "manual" });
  const destination = new URL(verification.headers.get("location"));
  assert.equal(destination.origin + destination.pathname, site + "/affiliates/auth/callback");
  assert.ok(destination.searchParams.has("code"), "Expected a PKCE code");
  const returned = await GET({ nextUrl: destination });
  assert.equal(returned.headers.get("location"), site + "/woocommerce");
  const owner = await currentUser();
  assert.ok(owner?.email_confirmed_at);
  assert.equal(owner.email, form.get("email"));
  await redirects(actions.checkout(form), "https://www.sandbox.paypal.com/subscriptions");
  assert.equal(checkoutOwner, owner.id);
  await redirects(actions.signOut(), "/woocommerce");
  assert.equal(await currentUser(), null);
  const replay = await GET({ nextUrl: destination });
  assert.equal(replay.headers.get("location"), site + "/woocommerce?notice=expired");
  assert.equal(await currentUser(), null);

  // Returning merchants use the branded hook. Verify its token directly,
  // including the case where mail opens in a different browser.
  await delay(1100);
  await redirects(actions.signIn(form), "/woocommerce?notice=sent");
  const next = await eventually(async () =>
    (await (await request(inbox + "/api/v1/messages")).json()).messages.find(
      (item) => item.ID !== message.ID,
    ),
  );
  const second = await (await request(inbox + "/api/v1/message/" + next.ID)).json();
  const confirmation = new URL(second.HTML.match(/href="([^"]+)"/)[1].replaceAll("&amp;", "&"));
  const { confirmationLink } = require("../src/lib/email/auth-email.ts");
  const link = new URL(
    confirmationLink({
      action: "magiclink",
      redirectTo: confirmation.searchParams.get("redirect_to"),
      tokenHash: confirmation.searchParams.get("token"),
      siteUrl: site,
    }),
  );
  jar.clear();
  const repeat = await GET({ nextUrl: link });
  assert.equal(repeat.headers.get("location"), site + "/woocommerce");
  assert.equal((await currentUser())?.id, owner.id);
  await redirects(actions.signOut(), "/woocommerce");
  assert.equal(await currentUser(), null);
});
