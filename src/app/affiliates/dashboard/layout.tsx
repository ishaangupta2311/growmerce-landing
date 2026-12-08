import { describeTerms } from "@/lib/affiliate/commission";
import { requirePartner } from "@/lib/affiliate/session";
import { PartnerPill } from "@/components/affiliate/reel/StatusPill";
import r from "@/components/affiliate/reel/reel.module.css";

import t from "../../(site)/_tools/tools.module.css";
import d from "../dashboard.module.css";

/**
 * The signed-in part of the frame: who the partner is, on what terms, and
 * where their application stands. The bar, the tabs and Sign out are the
 * layout above (`../layout.tsx`), which knows nothing about the partner.
 *
 * `requirePartner()` is called here as well as in every page beneath it, and
 * the repetition is on purpose. A layout is *not* a security boundary in the
 * App Router: it does not re-render on every navigation between its children,
 * so a check that lives only here would be skipped on a client-side move from
 * one tab to the next. Calling it in both places costs nothing — React's
 * `cache` collapses them into one lookup per request — and means no page can
 * be added later that quietly forgets.
 *
 * The state banner is the other thing this layout owns. A partner awaiting
 * approval can see everything, and their commissions are recorded but never
 * clear; being told that up front is better than working it out from a balance
 * that will not move.
 */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { partner } = await requirePartner();

  return (
    <>
      <header className={d.who}>
        <div className={d.whoSlate}>
          <p className={t.slate}>{partner.kind === "agency" ? "Agency partner" : "Creator partner"}</p>
          <PartnerPill status={partner.status} />
        </div>
        <h1 className={`${t.h2} ${d.whoName}`}>{partner.company}</h1>
        <p className={d.whoTerms}>{describeTerms(partner.kind, partner.commissionRateBps)}</p>
      </header>

      {partner.status === "pending" && (
        <p role="status" className={r.note}>
          <strong>Your application is with us.</strong> Your code works already. Share it and start
          referring. Commissions earned before we approve you are recorded and held; they begin
          clearing the moment your account is approved.
        </p>
      )}

      {children}
    </>
  );
}
