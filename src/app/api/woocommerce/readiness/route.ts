import { createHmac, timingSafeEqual } from "node:crypto";
import { billingEnabled, billingMode, serviceOrigin } from "@/lib/growsearch/woocommerce";
import { SITE_ORIGIN } from "@/lib/site-urls";
import { requireSupabaseEnv } from "@/lib/supabase/env";

// Deployment check only. Never accept an email address or send a sign-in link.
export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  const reject = () => new Response(null, { status: 401, headers });
  const secret = process.env.WOOCOMMERCE_BILLING_SECRET?.trim();
  const time = request.headers.get("x-growmerce-timestamp") ?? "";
  const signature = request.headers.get("x-growmerce-signature") ?? "";
  if (!secret || !billingEnabled() || !/^\d{13}$/.test(time) ||
    Math.abs(Date.now() - Number(time)) > 300000 || !/^sha256=[a-f0-9]{64}$/.test(signature)) {
    return reject();
  }
  const expected = createHmac("sha256", secret).update(time + "./api/woocommerce/readiness.").digest();
  if (!timingSafeEqual(expected, Buffer.from(signature.slice(7), "hex"))) return reject();
  try {
    const auth = requireSupabaseEnv();
    const settings = await fetch(new URL("/auth/v1/settings", auth.url), {
      headers: { apikey: auth.anonKey },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
    const result = settings.ok && await settings.json();
    return Response.json({
      email: result?.external?.email === true && result.disable_signup === false,
      mode: billingMode(),
      service: serviceOrigin(),
      site: process.env.WOOCOMMERCE_SITE_ORIGIN?.trim() || SITE_ORIGIN,
    }, { headers });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
