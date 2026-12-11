import { clientKey, overBudget } from "@/lib/preview/rate-limit";
import { recordContactSubmission } from "@/lib/contact";
import { isPhone } from "@/lib/phone";
import { normaliseStoreInput } from "@/lib/store-domain";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* The About page's form asks for a name, a business email, a contact number
   and a website; the website is kept as a bare host in `store`. */
const TOPIC = "About page enquiry";

const BUDGET = {
  limit: process.env.NODE_ENV === "development" ? 100 : 12,
  windowMs: 10 * 60 * 1000,
};

export async function POST(request: Request) {
  if (overBudget("contact", clientKey(request), BUDGET)) {
    return Response.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "invalid_body" }, { status: 400 });
  }

  const { name, email, phone, store, hp } = (body ?? {}) as {
    name?: unknown;
    email?: unknown;
    phone?: unknown;
    store?: unknown;
    hp?: unknown;
  };

  /* Quietly accept the honeypot so automated senders do not learn whether
     their request was filtered. */
  if (typeof hp === "string" && hp.trim()) {
    return Response.json({ ok: true });
  }

  if (typeof name !== "string" || !name.trim() || name.length > 120) {
    return Response.json({ ok: false, error: "invalid_name" }, { status: 400 });
  }
  if (typeof email !== "string" || email.length > 254 || !EMAIL.test(email.trim())) {
    return Response.json({ ok: false, error: "invalid_email" }, { status: 400 });
  }
  if (typeof phone !== "string" || !isPhone(phone)) {
    return Response.json({ ok: false, error: "invalid_phone" }, { status: 400 });
  }
  const host = typeof store === "string" ? normaliseStoreInput(store) : null;
  if (!host) {
    return Response.json({ ok: false, error: "invalid_store" }, { status: 400 });
  }

  const outcome = await recordContactSubmission({ name, email, phone, store: host, topic: TOPIC });

  if (outcome !== "inserted") {
    return Response.json({ ok: false, error: "unavailable" }, { status: 503 });
  }

  return Response.json({ ok: true });
}
