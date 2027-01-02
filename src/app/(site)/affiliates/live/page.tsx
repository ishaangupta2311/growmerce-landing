import { optionalAdmin } from "@/lib/admin/session";
import { optionalPartner } from "@/lib/affiliate/session";
import ProgramBody from "../ProgramBody";

export { metadata } from "../page";

/* /affiliates for a visitor with a session: a partner is offered their
   dashboard, a teammate the admin. Reached only through the rewrite in
   src/proxy.ts, so the address stays /affiliates. Never cached. */
export const dynamic = "force-dynamic";

export default async function ReelAffiliatesLive() {
  const [admin, partner] = await Promise.all([optionalAdmin(), optionalPartner()]);
  return <ProgramBody viewer={admin ? "admin" : partner ? "partner" : "guest"} />;
}
