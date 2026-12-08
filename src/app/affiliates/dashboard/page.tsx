import type { Metadata } from "next";
import Link from "next/link";

import { clearsAt } from "@/lib/affiliate/commission";
import { formatCountdown, formatDate, formatMoney } from "@/lib/affiliate/format";
import { requirePartner } from "@/lib/affiliate/session";
import { codesFor, dashboardSummary } from "@/lib/affiliate/store";
import type { DashboardSummary } from "@/lib/affiliate/types";
import CopyCode from "@/components/affiliate/CopyCode";
import Empty from "@/components/affiliate/reel/Empty";
import OnboardingVideo from "@/components/affiliate/OnboardingVideo";
import Panel from "@/components/affiliate/reel/Panel";
import StatCard, { Stats } from "@/components/affiliate/reel/StatCard";
import { Body, Head, Row, RowHeader, Table, Td, Th } from "@/components/affiliate/reel/Table";
import r from "@/components/affiliate/reel/reel.module.css";
import { CommissionPill, ReferralPill } from "@/components/affiliate/reel/StatusPill";

import { ArrowIcon } from "../../(site)/_components/icons";
import d from "../dashboard.module.css";

export const metadata: Metadata = { title: "Overview" };

/**
 * "41 subscribed · 7 on trial · 11 not yet paying · 1 cancelled", with the
 * empty buckets left out.
 *
 * Every bucket that has anything in it, because these sit under the total and
 * have to add up to it: the note used to name two of the four, so a partner
 * with 60 stores read a card saying 60 above a line accounting for 52 and no
 * way to tell which eight were missing. The words are the ones the stores page
 * puts on the same statuses, so counting the rows there gives the same answer.
 */
function referralNote(referrals: DashboardSummary["referrals"]): string {
  const buckets: [number, string][] = [
    [referrals.active, "subscribed"],
    [referrals.trialing, "on trial"],
    [referrals.linked, "not yet paying"],
    [referrals.cancelled, "cancelled"],
    [referrals.replaced, "moved to another partner"],
  ];
  return buckets
    .filter(([count]) => count > 0)
    .map(([count, label]) => `${count} ${label}`)
    .join(" · ");
}

/**
 * The page a partner opens to answer one question: how much of this can I have?
 *
 * Which is why "owed to you" is the emphasised card and the other three are
 * quiet. A row of four equally weighted numbers makes the reader work out
 * which one is theirs, and the one they will assume is the biggest.
 */
export default async function OverviewPage() {
  const { partner } = await requirePartner();
  const [summary, codes] = await Promise.all([
    dashboardSummary(partner.id, partner.payoutCurrency),
    codesFor(partner.id),
  ]);

  const { totals } = summary;
  const primary = codes.find((code) => code.active) ?? codes[0];

  return (
    <div className={d.stack}>
      <div className={d.lead}>
        <section className={d.sunCard}>
          <h2 className={d.sunSlate}>Your affiliate code</h2>
          <div className={d.sunCode}>
            {primary ? (
              <CopyCode code={primary.code} big />
            ) : (
              <p className={d.sunText}>No code yet. Write to us and we will sort it out today.</p>
            )}
          </div>
          <p className={d.sunText}>
            The merchant types this into Growsearch when they install it. Dashes and capitals do
            not matter: <code>acme7k2m9</code> and <code>ACME-7K2M9</code> are the same code.
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={d.sunPlush} src="/r2/reel/plush/p-point-left.webp" alt="" width={900} height={900} />
        </section>

        <Panel title="How to onboard a client">
          <OnboardingVideo />
          <p className={`${r.text} ${d.filmText}`}>
            A minute and a half, no sound: from copying your code to the first search on your
            client&apos;s store. Stuck on a step? Write to{" "}
            <a href="mailto:admin@growmerce.ai" className={r.link}>
              admin@growmerce.ai
            </a>
            .
          </p>
        </Panel>
      </div>

      <section className={d.stack}>
        <h2 className={r.sr}>Earnings</h2>
        <Stats>
          <StatCard
            emphasis
            label="Owed to you"
            value={formatMoney(totals.approvedCents, totals.currency)}
            note="Cleared and waiting on the next payout run."
          />
          <StatCard
            label="Still clearing"
            value={formatMoney(totals.pendingCents, totals.currency)}
            note="Inside the refund window. It becomes owed automatically."
          />
          <StatCard
            label="Paid to date"
            value={formatMoney(totals.paidCents, totals.currency)}
            note="Everything we have already sent you."
          />
          <StatCard
            label="Stores referred"
            value={String(summary.referrals.total)}
            note={referralNote(summary.referrals)}
          />
        </Stats>

        {summary.otherCurrencies.length > 0 && (
          <p className={r.text}>
            You have also earned{" "}
            {summary.otherCurrencies
              .map((other) => formatMoney(other.lifetimeCents, other.currency))
              .join(", ")}{" "}
            in other currencies. See{" "}
            <Link href="/affiliates/dashboard/earnings" className={r.link}>
              earnings
            </Link>
            .
          </p>
        )}
      </section>

      <Panel
        title="Latest commission"
        scroll={summary.recentCommissions.length > 0}
        action={
          <Link href="/affiliates/dashboard/earnings" className={r.more}>
            All earnings
            <ArrowIcon />
          </Link>
        }
      >
        {summary.recentCommissions.length === 0 ? (
          <Empty title="Nothing earned yet">
            The first commission appears the day one of your stores pays us,
            not when they install, and not when they start a trial.
          </Empty>
        ) : (
          <Table caption="Your most recent commissions">
            <Head>
              <Th>Store</Th>
              <Th>Status</Th>
              <Th>Date</Th>
              <Th numeric>Amount</Th>
            </Head>
            <Body>
              {summary.recentCommissions.map((commission) => (
                <Row key={commission.id}>
                  <RowHeader>
                    <span className={r.name}>{commission.shopName ?? commission.shop}</span>
                  </RowHeader>
                  <Td label="Status">
                    <CommissionPill status={commission.status} />
                    {commission.status === "pending" && (
                      <span className={r.soon}>{formatCountdown(clearsAt(commission.createdAt))}</span>
                    )}
                  </Td>
                  <Td label="Date">{formatDate(commission.createdAt)}</Td>
                  <Td numeric primary>
                    {formatMoney(commission.amountCents, commission.currency)}
                  </Td>
                </Row>
              ))}
            </Body>
          </Table>
        )}
      </Panel>

      <Panel
        title="Recently referred stores"
        scroll={summary.recentReferrals.length > 0}
        action={
          <Link href="/affiliates/dashboard/sites" className={r.more}>
            All stores
            <ArrowIcon />
          </Link>
        }
      >
        {summary.recentReferrals.length === 0 ? (
          <Empty title="No stores yet">
            A store appears here the moment a merchant enters your code in
            Growsearch, before they pay anything.
          </Empty>
        ) : (
          <Table caption="Stores that entered your code most recently">
            <Head>
              <Th>Store</Th>
              <Th>Status</Th>
              <Th>Referred</Th>
              <Th numeric>Earned</Th>
            </Head>
            <Body>
              {summary.recentReferrals.map((referral) => (
                <Row key={referral.id}>
                  <RowHeader>
                    <span className={r.name}>{referral.shopName ?? referral.shop}</span>
                    {referral.shopName && <span className={r.sub}>{referral.shop}</span>}
                  </RowHeader>
                  <Td label="Status">
                    <ReferralPill status={referral.status} />
                  </Td>
                  <Td label="Referred">{formatDate(referral.linkedAt)}</Td>
                  <Td numeric primary>
                    {formatMoney(referral.earnedCents, referral.currency)}
                  </Td>
                </Row>
              ))}
            </Body>
          </Table>
        )}
      </Panel>
    </div>
  );
}
