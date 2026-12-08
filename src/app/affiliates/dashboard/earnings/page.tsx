import type { Metadata } from "next";

import { clearsAt, formatRate, HOLD_DAYS } from "@/lib/affiliate/commission";
import { formatCountdown, formatDate, formatMoney } from "@/lib/affiliate/format";
import { requirePartner } from "@/lib/affiliate/session";
import { offsetFor, PAGE_SIZE, pageCountFor, pageFrom } from "@/lib/affiliate/paging";
import { commissionCountFor, commissionsFor, totalsFor } from "@/lib/affiliate/store";
import Empty from "@/components/affiliate/reel/Empty";
import Pager from "@/components/affiliate/Pager";
import Panel from "@/components/affiliate/reel/Panel";
import StatCard, { Stats } from "@/components/affiliate/reel/StatCard";
import { CommissionPill } from "@/components/affiliate/reel/StatusPill";
import { Body, Head, Row, RowHeader, Table, Td, Th } from "@/components/affiliate/reel/Table";
import r from "@/components/affiliate/reel/reel.module.css";

import d from "../../dashboard.module.css";

export const metadata: Metadata = { title: "Earnings" };

/**
 * The ledger itself, one row per amount earned.
 *
 * Every row shows what the store was charged as well as what it earned. A
 * partner who can see both can check our arithmetic against their rate, and a
 * commission somebody can check is a commission they do not have to email about.
 *
 * Reversed rows are listed rather than hidden. A balance that quietly shrinks
 * between two visits is the thing this page exists to make impossible.
 *
 * Paged, fifty at a time, against a real count. The count comes first because
 * the page number is clamped to it — a `?page=` past the end shows the last
 * page, not an empty table — so the rows cannot be fetched in the same round.
 */
export default async function EarningsPage({
  searchParams,
}: {
  /* A repeated key resolves to an array — `?page=2&page=5` is a URL somebody
     can type — so the type says so and `pageFrom` takes the last of them. */
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const { partner } = await requirePartner();
  const [{ page: requested }, totals, total] = await Promise.all([
    searchParams,
    totalsFor(partner.id),
    commissionCountFor(partner.id),
  ]);
  const pageCount = pageCountFor(total);
  const page = pageFrom(requested, pageCount);
  const commissions = await commissionsFor(partner.id, PAGE_SIZE, offsetFor(page));

  /* The same zeroed row the payouts page falls back to, for the same reason.
     `totalsFor` returns one row per currency that has earned something, so a
     partner approved this morning has no rows at all — as does one whose only
     commission was reversed — and a page that renders no cards whatsoever
     reads as a page that failed rather than as a balance of nothing. */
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

  return (
    <div className={d.stack}>
      {balances.map((total) => (
        <section key={total.currency}>
          {balances.length > 1 && <h2 className={r.groupTitle}>In {total.currency}</h2>}
          <Stats>
            <StatCard
              emphasis
              label="Owed to you"
              value={formatMoney(total.approvedCents, total.currency)}
            />
            <StatCard
              label="Still clearing"
              value={formatMoney(total.pendingCents, total.currency)}
              note={`Commission clears ${HOLD_DAYS} days after the payment it came from.`}
            />
            <StatCard label="Paid to date" value={formatMoney(total.paidCents, total.currency)} />
            <StatCard
              label="Lifetime"
              value={formatMoney(total.lifetimeCents, total.currency)}
              note="Everything ever earned, minus anything reversed."
            />
          </Stats>
        </section>
      ))}

      <Panel
        title={`Every commission (${total})`}
        scroll={commissions.length > 0}
        action={<span className={r.aside}>Your rate: {formatRate(partner.commissionRateBps)}</span>}
      >
        {commissions.length === 0 ? (
          <Empty plush title="Nothing earned yet">
            Commission is created the day a store you referred actually pays us.
            An install or a free trial does not earn; the payment does.
          </Empty>
        ) : (
          <Table caption="Every commission you have earned">
            <Head>
              <Th>Store</Th>
              <Th>Status</Th>
              <Th>Period</Th>
              <Th numeric>Store paid</Th>
              <Th numeric>Your share</Th>
            </Head>
            <Body>
              {commissions.map((commission) => (
                <Row key={commission.id}>
                  <RowHeader>
                    <span className={r.name}>{commission.shopName ?? commission.shop}</span>
                    <span className={r.sub}>
                      {commission.kind === "one_time" ? "One-off" : "Recurring"} ·{" "}
                      {formatDate(commission.createdAt)}
                    </span>
                  </RowHeader>
                  <Td label="Status">
                    <CommissionPill status={commission.status} />
                    {commission.status === "pending" && (
                      <span className={r.soon}>{formatCountdown(clearsAt(commission.createdAt))}</span>
                    )}
                  </Td>
                  <Td label="Period">
                    {commission.periodStart && commission.periodEnd ? (
                      <span className={d.period}>
                        {formatDate(commission.periodStart)} – {formatDate(commission.periodEnd)}
                      </span>
                    ) : (
                      <span className={r.dim}>-</span>
                    )}
                  </Td>
                  <Td numeric label="Store paid">
                    <span className={d.paid}>{formatMoney(commission.chargeCents, commission.currency)}</span>
                  </Td>
                  <Td numeric primary>
                    <span className={commission.status === "reversed" ? d.reversed : undefined}>
                      {formatMoney(commission.amountCents, commission.currency)}
                    </span>
                  </Td>
                </Row>
              ))}
            </Body>
          </Table>
        )}
      </Panel>

      <Pager
        page={page}
        pageCount={pageCount}
        total={total}
        noun="commission"
        href={(n) =>
          n <= 1 ? "/affiliates/dashboard/earnings" : `/affiliates/dashboard/earnings?page=${n}`
        }
      />
    </div>
  );
}
