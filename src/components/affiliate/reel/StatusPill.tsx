import type { CommissionStatus, PartnerStatus, ReferralStatus } from "@/lib/affiliate/types";

import { COMMISSION, PARTNER, REFERRAL, type Tone } from "../StatusPill";
import r from "./reel.module.css";

/**
 * The small word beside a row, as a mono tag.
 *
 * The words and their tones are `../StatusPill`'s, shared with the admin, so
 * a partner and the person paying them read the same thing. Colour is never
 * the only signal: every state has its own word.
 */
function Pill({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className={r.pill} data-tone={tone}>
      {children}
    </span>
  );
}

export function ReferralPill({ status }: { status: ReferralStatus }) {
  return <Pill tone={REFERRAL[status].tone}>{REFERRAL[status].label}</Pill>;
}

export function CommissionPill({ status }: { status: CommissionStatus }) {
  return <Pill tone={COMMISSION[status].tone}>{COMMISSION[status].label}</Pill>;
}

export function PartnerPill({ status }: { status: PartnerStatus }) {
  return <Pill tone={PARTNER[status].tone}>{PARTNER[status].label}</Pill>;
}
