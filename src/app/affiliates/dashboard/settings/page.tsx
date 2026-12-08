import type { Metadata } from "next";

import { describeTerms, formatRate, HOLD_DAYS } from "@/lib/affiliate/commission";
import { formatCode } from "@/lib/affiliate/codes";
import { formatDate } from "@/lib/affiliate/format";
import { requirePartner } from "@/lib/affiliate/session";
import { codesFor } from "@/lib/affiliate/store";
import CopyCode from "@/components/affiliate/CopyCode";
import Panel from "@/components/affiliate/reel/Panel";
import { PayoutForm, ProfileForm } from "@/components/affiliate/forms/SettingsForms";
import { Body, Head, Row, RowHeader, Table, Td, Th } from "@/components/affiliate/reel/Table";
import r from "@/components/affiliate/reel/reel.module.css";

import d from "../../dashboard.module.css";

export const metadata: Metadata = { title: "Settings" };

/**
 * The four things a partner can see about their own account, and the two they
 * can change.
 *
 * The terms panel is read-only and says so. A partner's rate and programme are
 * what they agreed to; making them look editable and then rejecting the edit is
 * worse than not offering it, and quietly letting somebody change their own
 * commission rate is worse than both.
 */
export default async function SettingsPage() {
  const { partner } = await requirePartner();
  const codes = await codesFor(partner.id);

  return (
    <div className={d.stack}>
      <div className={d.pair}>
        <Panel title="Your details">
          <ProfileForm partner={partner} />
        </Panel>

        <Panel title="How you get paid">
          <PayoutForm partner={partner} />
        </Panel>
      </div>

      <div className={d.pair}>
        <Panel title="Your codes" scroll={codes.length > 1}>
          {codes.length <= 1 ? (
            <div className={d.codes}>
              {codes[0] ? (
                <>
                  <CopyCode code={codes[0].code} />
                  <p className={r.text}>
                    {codes[0].referralCount === 0
                      ? "No store has used it yet."
                      : `${codes[0].referralCount} store${codes[0].referralCount === 1 ? " has" : "s have"} used it.`}{" "}
                    Need a second code for each campaign or client?
                    Ask us and we will add it.
                  </p>
                </>
              ) : (
                <p className={r.text}>No code yet. Write to us and we will sort it out today.</p>
              )}
            </div>
          ) : (
            <Table caption="Every affiliate code on your account">
              <Head>
                <Th>Code</Th>
                <Th>Label</Th>
                <Th>Created</Th>
                <Th numeric>Stores</Th>
              </Head>
              <Body>
                {codes.map((code) => (
                  <Row key={code.id}>
                    <RowHeader>
                      <code className={r.codeCell}>{formatCode(code.code)}</code>
                      {!code.active && <span className={r.soon}>retired</span>}
                    </RowHeader>
                    <Td label="Label">{code.label ?? <span className={r.dim}>-</span>}</Td>
                    <Td label="Created">{formatDate(code.createdAt)}</Td>
                    <Td numeric label="Stores">
                      {code.referralCount}
                    </Td>
                  </Row>
                ))}
              </Body>
            </Table>
          )}
        </Panel>

        <Panel title="Your terms">
          <dl className={d.terms}>
            <div>
              <dt>Programme</dt>
              <dd>{partner.kind === "agency" ? "Web-dev agency" : "Creator"}</dd>
            </div>
            <div>
              <dt>Commission rate</dt>
              <dd>{formatRate(partner.commissionRateBps)}</dd>
            </div>
            <div>
              <dt>Sign-in email</dt>
              <dd className={d.email}>{partner.email}</dd>
            </div>
            <div>
              <dt>Joined</dt>
              <dd>{formatDate(partner.createdAt)}</dd>
            </div>
          </dl>

          <p className={`${r.text} ${d.termsNote}`}>
            {describeTerms(partner.kind, partner.commissionRateBps)} Commission
            clears {HOLD_DAYS} days after the payment it came from. These terms are
            set on your account and are not editable here. If something needs to
            change, write to us and we will change it properly.
          </p>
        </Panel>
      </div>
    </div>
  );
}
