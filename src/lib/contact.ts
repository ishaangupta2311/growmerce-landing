import { tryDb } from "@/lib/db";

export type ContactSubmission = {
  name: string;
  email: string;
  phone: string;
  /** The website, as a bare host. */
  store: string;
  topic: string;
};

export type ContactOutcome = "inserted" | "unavailable";

/** Stores one contact request without putting its contents into logs. */
export async function recordContactSubmission(
  entry: ContactSubmission,
): Promise<ContactOutcome> {
  const name = entry.name.trim().slice(0, 120);
  const email = entry.email.trim().toLowerCase();
  const phone = entry.phone.trim().slice(0, 24);
  const topic = entry.topic.trim().slice(0, 80);
  const store = entry.store.trim().slice(0, 253);

  return tryDb(
    "contact insert",
    async (sql) => {
      const rows = await sql`
        insert into marketing.contact_submission
          (name, email, phone, store, topic)
        values
          (${name}, ${email}, ${phone}, ${store}, ${topic})
        returning id
      `;
      return rows.length > 0 ? "inserted" : "unavailable";
    },
    "unavailable",
  );
}
