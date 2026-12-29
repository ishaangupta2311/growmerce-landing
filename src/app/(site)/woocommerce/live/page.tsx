import { billing, billingEnabled } from "@/lib/growsearch/woocommerce";
import { sampleAccount, wooSamples } from "@/lib/growsearch/woo-sample";
import { currentUser } from "@/lib/supabase/server";
import BillingView from "../BillingView";

export { metadata } from "../page";

/* /woocommerce for a visitor with a session, or with anything in the query
   string (a notice, a picked plan, a sample). Reached only through the rewrite
   in src/proxy.ts, so the address stays /woocommerce. Never cached: it shows
   one merchant's email and stores. */
export const dynamic = "force-dynamic";

export default async function WooCommerceLive({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; sample?: string; plan?: string }>;
}) {
  // `plan`: the plan picked on /pricing or the Growsearch page, picked here too.
  const { notice, sample: view, plan } = await searchParams;
  // A preview or local build without billing shows sample data instead.
  const sample = wooSamples() ? sampleAccount(view) : null;
  const user = !sample && billingEnabled() ? await currentUser() : null;
  const verified = user?.email_confirmed_at && user.email && !user.is_anonymous ? user : null;
  const merchant: { email: string } | null = sample
    ? sample.email
      ? { email: sample.email }
      : null
    : verified && { email: verified.email! };
  const account = sample
    ? sample.account
    : billingEnabled()
      ? await billing("account", verified?.id ?? null).catch(() => null)
      : null;
  return <BillingView merchant={merchant} account={account} sample={sample} notice={notice} plan={plan} />;
}
