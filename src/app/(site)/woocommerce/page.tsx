import { signedOutAccount } from "@/lib/growsearch/woo-sale";
import { sampleAccount, wooSamples } from "@/lib/growsearch/woo-sample";
import BillingView from "./BillingView";

export const metadata = { title: "Growsearch for WooCommerce", robots: { index: false, follow: false } };

/* Prices are on this page, so it keeps a short timer. */
export const revalidate = 300;

/* The plans, as a signed-out visitor sees them. One copy is shared by
   everyone, so nothing here may read the session or the query string:
   src/proxy.ts sends a request with either to ./live instead. */
export default async function WooCommerce() {
  const sample = wooSamples() ? sampleAccount(undefined) : null;
  return <BillingView merchant={null} account={sample ? sample.account : await signedOutAccount()} sample={sample} />;
}
