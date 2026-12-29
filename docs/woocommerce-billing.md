# Growsearch for WooCommerce

The public page is `/growsearch/woocommerce`: what the plugin does, its setup and its plans. The account page, where a plan is bought and managed, is `/woocommerce`. The menus, footer, home, Growsearch and pricing pages always link to them, on www only (search.growmerce.ai redirects both there). The website handles verified email sign-in with the existing Supabase project. Render handles pricing, PayPal API calls, verified webhooks, paid access and connection keys. Shopify billing is separate.

## Deployment configuration

| Variable | Value and default | Secret | Environment |
| --- | --- | --- | --- |
| WOOCOMMERCE_BILLING_SECRET | Shared random string, at least 32 characters, unset disables billing | Yes | Server only. Match the Render service for this environment. Use a separate value for each environment. |
| GROWSEARCH_APP_URL | HTTPS origin only, default https://smart-search-gsog.onrender.com | No | Existing service setting. Use an isolated service and database for sandbox tests. |
| WOOCOMMERCE_SITE_ORIGIN | HTTPS website origin, default https://www.growmerce.ai | No | Match the return site configured on Render. Use the testing site in sandbox. |
| NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY | Existing Supabase project URL and public anonymous key, both required | No | Use a sandbox project for testing. Missing settings hide checkout. |

Allow the exact callback `https://www.growmerce.ai/affiliates/auth/callback?next=/woocommerce` in Supabase, using the test origin in sandbox. Enable email signup and the site's existing Send Email hook. The same link supports new and existing merchants. Sign-in happens before approval. An authenticated server action signs the request using the verified user ID. The browser never selects the billing account. PayPal credentials live on Render only.

Rebuild after changing configuration. The public pages (`/growsearch/woocommerce`, the home page, `/try`) say checkout opens soon while billing is off on a deployment and show the service's plans otherwise. They ask the service once an hour (`src/lib/growsearch/woo-sale.ts`). `/woocommerce`, which shows the prices, is cached for five minutes for signed-out visitors, so a price change needs no rebuild; signed-in merchants, and any address with a query string, are served live by `/woocommerce/live` through a rewrite in `src/proxy.ts`. Previews and local builds without billing show sample plans and an account at `/woocommerce?sample=signed-out|new|stores|unavailable` (`src/lib/growsearch/woo-sample.ts`); every action refuses to run there, and Vercel production never shows samples. Keep billing disabled while reviewing WooCommerce prices, allowance, tax handling, service terms and privacy disclosures. Use the app repository's `docs/woocommerce-paypal.md` for PayPal provisioning and the end-to-end sandbox check. Check the ZIP against the latest tested app package before each site release. The download link uses the version in `src/lib/growsearch/plugin.json`. From the app repository run `python3 scripts/woocommerce/site-package.py /path/to/website --write` to copy the current release. Commit the manifest and ZIP together. Omit `--write` to compare the release byte for byte.

## Verification


Run `node --conditions=react-server --import tsx --test scripts/woocommerce.test.ts` and `npm run build`. The automated tests exercise the email template, return path, redirect restrictions and request signature without sending email or creating payments.

The server signs the expected PayPal mode on every operation. Vercel production expects live, all other environments expect sandbox. This is derived from Vercel's server-side VERCEL_ENV string. Never put live keys or production billing secrets into a preview. The deployment preview without Supabase or billing settings shows checkout unavailable.

The app launch CLI signs a timestamp and the path of an empty POST to `/api/woocommerce/readiness` with the server-only billing secret. This checks the selected service, site, PayPal environment and Supabase email signup availability. It sends no email. Confirm callback allowlisting and delivery separately with a sandbox mailbox.

## Isolated merchant sign-in test

Run `node --import tsx --test scripts/woocommerce-auth.integration.mjs` with Docker running. The test starts disposable PostgreSQL, Supabase Auth and Mailpit containers. Ports bind to loopback and test mail stays in Mailpit. The website actions use an in-memory request cookie jar and the real Supabase client. The test checks signup, the PKCE callback, verified ownership, sign-out, rejected code reuse and the branded magic link for a returning merchant. The checkout response is a fixture. The test requires no operator credentials and removes its containers and volumes when it finishes.

Each website deployment accepts approval links only for its own billing mode. Vercel production permits https://www.paypal.com and preview or local builds permit https://www.sandbox.paypal.com. There is no override. Keep the sandbox merchant mailbox separate from the PayPal Personal sandbox buyer account. The buyer is the simulated payer and the Business app is the seller.

A hosted preview still needs a dedicated Supabase project, the exact preview callback on its redirect allowlist, the matching sandbox billing configuration and a mailbox that can receive the test link. Verify both signup and returning merchant sign-in there before launching.
