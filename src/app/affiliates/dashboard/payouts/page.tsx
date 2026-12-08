import type { Metadata } from "next";
import Link from "next/link";

import { HOLD_DAYS } from "@/lib/affiliate/commission";
import { formatDate, formatMoney } from "@/lib/affiliate/format";
import { requirePartner } from "@/lib/affiliate/session";
import { payoutsFor, totalsFor } from "@/lib/affiliate/store";
import Empty from "@/components/affiliate/reel/Empty";
import Panel from "@/components/affiliate/reel/Panel";
import StatCard, { Stats } from "@/components/affiliate/reel/StatCard";
import { Body, Head, Row, RowHeader, Table, Td, Th } from "@/components/affiliate/reel/Table";
import r from "@/components/affiliate/reel/reel.module.css";

import t from "../../../(site)/_tools/tools.module.css";
import d from "../../dashboard.module.css";

export const metadata: Metadata = { title: "Payouts" };

const METHOD_LABEL: Record<string, string> = {
  bank: "Bank transfer",
  paypal: "PayPal",
  wise: "Wise",
  other: "Other",
};

/**
 * What we have sent, and what is waiting to be sent.
 *
 * There is no "request payout" button, and its absence is the honest part of
 * this page: payouts are made by hand in this build, so a button would be a
 * form that emails somebody. The page says what actually happens instead, which
 * is the thing a partner needs in order to stop wondering.
 *
 * One set of figures per currency, never a sum across them. A partner paid
 * USD 1,000 and now owed EUR 100 must not read "Ready to pay USD 0.00" — which
 * is what showing only the largest currency did. The same rule the earnings
 * page follows, for the same reason: money in two currencies is two amounts.
 */
export default async function PayoutsPage() {
  const { partner } = await requirePartner();
  const [payouts, totals] = await Promise.all([payoutsFor(partner.id), totalsFor(partner.id)]);

  const balances =
    totals.length > 0
      ? totals
      : [
          {
            currency: partner.payoutCurrency,
            approvedCents: 0,
            pendingCents: 0,
            paidCents: 0,
            lifetimeCents: 0,
          },
        ];

  const hasPayoutDetails = Boolean(partner.payoutMethod && partner.payoutDetails);

  return (
    <div className={d.stack}>
      {balances.map((owed) => (
        <section key={owed.currency}>
          {balances.length > 1 && <h2 className={r.groupTitle}>In {owed.currency}</h2>}
          <Stats>
            <StatCard
              emphasis
              label="Ready to pay"
              value={formatMoney(owed.approvedCents, owed.currency)}
              note="Cleared, and included in the next run."
            />
            <StatCard
              label="Still clearing"
              value={formatMoney(owed.pendingCents, owed.currency)}
              note={`Becomes payable ${HOLD_DAYS} days after each payment.`}
            />
            <StatCard label="Paid to date" value={formatMoney(owed.paidCents, owed.currency)} />
          </Stats>
        </section>
      ))}

      {!hasPayoutDetails && (
        <p role="status" className={r.note}>
          <strong>We do not know where to send your money.</strong> Your commissions are safe and
          still adding up, but nothing can be paid out until you{" "}
          <Link href="/affiliates/dashboard/settings" className={r.link}>
            add your payout details
          </Link>
          .
        </p>
      )}

      <Panel title="Payout history" scroll={payouts.length > 0}>
        {payouts.length === 0 ? (
          <Empty plush title="No payouts yet">
            We pay out by hand once a month, against everything that has cleared.
            When we do, it appears here with the reference your bank will show.
          </Empty>
        ) : (
          <Table caption="Payouts we have sent you">
            <Head>
              <Th>Date</Th>
              <Th>Method</Th>
              <Th>Reference</Th>
              <Th>Covers</Th>
              <Th numeric>Amount</Th>
            </Head>
            <Body>
              {payouts.map((payout) => (
                <Row key={payout.id}>
                  <RowHeader>
                    <span className={r.name}>{formatDate(payout.paidAt)}</span>
                  </RowHeader>
                  <Td label="Method">{METHOD_LABEL[payout.method] ?? payout.method}</Td>
                  <Td label="Reference">
                    {payout.reference ? (
                      <code className={r.mono}>{payout.reference}</code>
                    ) : (
                      <span className={r.dim}>-</span>
                    )}
                  </Td>
                  <Td label="Covers">
                    {payout.commissionCount} commission
                    {payout.commissionCount === 1 ? "" : "s"}
                  </Td>
                  <Td numeric primary>
                    {formatMoney(payout.amountCents, payout.currency)}
                  </Td>
                </Row>
              ))}
            </Body>
          </Table>
        )}
      </Panel>

      <section className={d.works}>
        <h2 className={t.slate}>How payouts work</h2>
        <ol className={d.steps}>
          <li>
            <span className={d.stepN} aria-hidden>
              01
            </span>
            <p>
              A store you referred pays us. Your commission is created the same day and starts its{" "}
              {HOLD_DAYS}-day hold.
            </p>
          </li>
          <li>
            <span className={d.stepN} aria-hidden>
              02
            </span>
            <p>
              After {HOLD_DAYS} days the payment can no longer be refunded, so the commission clears
              and becomes owed to you.
            </p>
          </li>
          <li>
            <span className={d.stepN} aria-hidden>
              03
            </span>
            <p>
              Once a month we send everything that has cleared, to the details on your settings
              page, and record it above.
            </p>
          </li>
        </ol>
        <p className={r.text}>
          Anything unclear or missing?{" "}
          <Link href="/help" className={r.link}>
            Ask us
          </Link>
          . We would rather explain it than have you guess.
        </p>
      </section>
    </div>
  );
}
