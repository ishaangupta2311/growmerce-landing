import type { Metadata } from "next";

import ProgramBody from "./ProgramBody";

export const metadata: Metadata = {
  title: "Affiliate program",
  description:
    "Refer stores to Growmerce and get paid. Agencies earn on every payment for as long as the store stays; creators earn a share of the first.",
};

/**
 * The public page. The only one on this surface a signed-out visitor is meant
 * to read, and the only one that has to sell anything.
 *
 * The two programs are set out side by side rather than blended into one
 * "earn up to 30%" claim. They are genuinely different offers — one pays every
 * month, one pays once — and an agency who signs up believing they get the
 * bigger number is a partner we have to disappoint later.
 *
 * The rates come from `commission.ts` rather than being typed in here, so the
 * page cannot end up advertising a rate the ledger does not pay.
 */
export default function AffiliateProgramPage() {
  return <ProgramBody />;
}
