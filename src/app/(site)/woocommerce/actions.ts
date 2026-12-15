"use server";
import { redirect } from "next/navigation";
import { billing, billingEnabled, BillingError, approvalUrl } from "@/lib/growsearch/woocommerce";
import { currentUser, supabaseServer } from "@/lib/supabase/server";
import { SITE_ORIGIN } from "@/lib/site-urls";

function notice(code: string): never {
  redirect("/woocommerce?notice=" + code);
}
function field(form: FormData, name: string) {
  return String(form.get(name) ?? "").trim();
}
async function owner() {
  if (!billingEnabled()) notice("unavailable");
  const user = await currentUser();
  if (!user?.email_confirmed_at || !user.email || user.is_anonymous) notice("expired");
  return user.id;
}

export async function signIn(form: FormData) {
  const email = field(form, "email");
  if (!billingEnabled() || !/^\S+@\S+\.\S+$/.test(email) || email.length > 254) notice("email");
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: new URL(
        "/affiliates/auth/callback?next=/woocommerce",
        process.env.WOOCOMMERCE_SITE_ORIGIN?.trim() || SITE_ORIGIN,
      ).href,
    },
  });
  notice(error ? "email" : "sent");
}

export async function signOut() {
  const supabase = await supabaseServer();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/woocommerce");
}

export async function checkout(form: FormData) {
  const id = await owner();
  let destination: string;
  try {
    const response = await billing("checkout", id, {
      siteUrl: field(form, "siteUrl"),
      plan: field(form, "plan"),
    });
    destination = approvalUrl(response.url);
  } catch (error) {
    if (error instanceof BillingError && error.status === 400) notice("invalid");
    if (error instanceof BillingError && error.status === 409) notice("existing");
    notice("unavailable");
  }
  redirect(destination);
}

export async function cancel(form: FormData) {
  const id = await owner();
  if (field(form, "confirm") !== "yes") notice("confirm");
  try {
    await billing("cancel", id, { id: field(form, "id"), confirm: true });
  } catch {
    notice("cancelFailed");
  }
  notice("cancelled");
}

export async function connectionKey(
  _previous: { key?: string; error?: string },
  form: FormData,
): Promise<{ key?: string; error?: string }> {
  const id = await owner();
  try {
    return await billing("key", id, {
      id: field(form, "id"),
      version: field(form, "version"),
      replace: field(form, "replace") === "yes",
    });
  } catch {
    return {
      error: "Could not issue a key. Refresh the page and check your paid access before trying again.",
    };
  }
}
