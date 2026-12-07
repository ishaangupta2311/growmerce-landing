import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Settings } from "lucide-react";

import { AppIcon, PlatformChip, StatusChip } from "@/components/admin/apps/bits";
import StoreTable, { HiddenStoreList } from "@/components/admin/apps/StoreTable";
import { LocalTime } from "@/components/admin/overlay";
import { ButtonLink, Card, EmptyState, PageHeader } from "@/components/admin/ui";
import { requireAccess } from "@/lib/admin/session";
import { formatMoney, SOON_DAYS, summarizeBilling } from "@/lib/apps/billing";
import { chargedWithin, chargesWithout, loadCharges, withCharges } from "@/lib/apps/charges";
import { loadPlans, plansForSummary, plansWithout, withPlans } from "@/lib/apps/plans";
import { appSecret, fetchStores } from "@/lib/apps/connection";
import { getApp, hiddenStores, starredStores } from "@/lib/apps/store";
import { percentChange, QUIET_DAYS, summarize } from "@/lib/apps/summary";
import type { AppRow, StoreRow } from "@/lib/apps/types";
import { allows, appKey, APP_SETTINGS, type Grant } from "@/lib/team/permissions";

export async function generateMetadata({ params }: PageProps<"/admin/apps/[appId]">): Promise<Metadata> {
  /* Checked here too, so the tab title never names an app the role cannot see. */
  const { appId } = await params;
  await requireAccess(appKey(appId));
  const app = await getApp(appId);
  return { title: app?.name ?? "App" };
}

/**
 * One app: how many stores use it, and every store, starred ones first. The
 * header draws at once; the figures wait for the app, which may be waking up.
 */
export default async function AppPage({ params }: PageProps<"/admin/apps/[appId]">) {
  const { appId } = await params;
  const { grant } = await requireAccess(appKey(appId));
  const app = await getApp(appId);
  if (!app) notFound();
  const canSettings = allows(grant, APP_SETTINGS);

  return (
    <>
      <PageHeader
        back={{ href: "/admin/apps", label: "Your apps" }}
        title={
          <span className="flex items-center gap-3">
            <AppIcon app={app} size="lg" />
            {app.name}
          </span>
        }
        description={
          <span className="flex flex-wrap gap-1.5 pt-1">
            {app.platforms.map((platform) => (
              <PlatformChip key={platform} platform={platform} />
            ))}
          </span>
        }
        actions={
          canSettings && (
            <ButtonLink href={`/admin/apps/${app.id}/settings`}>
              <Settings className="size-4" />
              App settings
            </ButtonLink>
          )
        }
      />
      <Suspense fallback={<StoresLoading name={app.name} />}>
        <AppStores app={app} grant={grant} />
      </Suspense>
    </>
  );
}

function StoresLoading({ name }: { name: string }) {
  return (
    <div aria-busy="true" className="space-y-4">
      <p className="text-sm text-zinc-500">Asking {name} for its stores. A sleeping app can take up to a minute to wake.</p>
      <div className="grid animate-pulse grid-cols-2 gap-3 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-[104px] rounded-xl border border-zinc-200 bg-white" />
        ))}
      </div>
      <div className="h-80 animate-pulse rounded-xl border border-zinc-200 bg-white" />
    </div>
  );
}

function Stat({ label, value, note, tone = "muted" }: { label: string; value: string; note?: string; tone?: "good" | "warn" | "muted" }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-xs">
      <p className="text-xs font-semibold text-zinc-500">{label}</p>
      <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-zinc-900 tabular-nums">{value}</p>
      {note && (
        <p
          className={
            tone === "good"
              ? "mt-0.5 text-xs font-semibold text-emerald-600"
              : tone === "warn"
                ? "mt-0.5 text-xs font-semibold text-amber-700"
                : "mt-0.5 text-xs font-semibold text-zinc-500"
          }
        >
          {note}
        </p>
      )}
    </div>
  );
}

/**
 * A row for each hidden store the app's list does not hold (or every hidden
 * store when the list could not be read), so it can still be tracked again.
 */
function unlistedHiddenRows(
  records: { id: string; shopDomain: string | null }[],
  listed: Set<string>,
  starred: Set<string>,
): StoreRow[] {
  return records
    .filter((record) => !listed.has(record.id))
    .map((record) => {
      const address = record.shopDomain ?? record.id.replace(/^[a-z]+:/, "");
      return {
        id: record.id,
        platform: record.id.match(/^([a-z]+):/)?.[1] ?? "shopify",
        name: address,
        domain: address,
        plan: null,
        status: "uninstalled",
        since: null,
        inactiveSince: null,
        activity: null,
        dashboard: false,
        starred: starred.has(record.id),
        hidden: true,
        unlisted: true,
      };
    });
}

/** The hidden stores under a connection message: bringing one back needs only this site's database. */
async function HiddenWhileOffline({ app, grant }: { app: AppRow; grant: Grant }) {
  const [hidden, starred] = await Promise.all([hiddenStores(app.id), starredStores(app.id)]);
  const rows = unlistedHiddenRows(hidden.records, new Set(), starred);
  if (!rows.length) return null;
  return <HiddenStoreList appId={app.id} stores={rows} canEdit={allows(grant, appKey(app.id), "edit")} />;
}

async function AppStores({ app, grant }: { app: AppRow; grant: Grant }) {
  const canSettings = allows(grant, APP_SETTINGS);
  if (!appSecret(app)) {
    return (
      <>
        <Card title="Not connected yet">
          <EmptyState
            title={`${app.secretEnv} is not set`}
            action={canSettings && <ButtonLink href={`/admin/apps/${app.id}/settings`}>Open app settings</ButtonLink>}
          >
            Set the same secret on {app.name} and on this site, then reload. Until then the admin cannot ask {app.name}{" "}
            for its stores.
          </EmptyState>
        </Card>
        <HiddenWhileOffline app={app} grant={grant} />
      </>
    );
  }

  /* The app and Shopify are asked at once; the Shopify reads (which never
     throw) are only waited for once the app has answered, so an outage
     shows at once. Hidden stores' plans are not looked up: the hidden list
     comes first (one quick query) so they take no lookup time. */
  const storesRead = fetchStores(app);
  const chargesRead = loadCharges(app);
  const [starred, hidden] = await Promise.all([starredStores(app.id), hiddenStores(app.id)]);
  const billingReads = Promise.all([chargesRead, loadPlans(app, { skip: hidden.shopDomains })]);
  const answer = await storesRead;
  if (!answer.ok) {
    const rows = unlistedHiddenRows(hidden.records, new Set(), starred);
    return (
      <>
        <Card title={`Couldn't reach ${app.name}`}>
          <EmptyState
            title={answer.error}
            action={canSettings && <ButtonLink href={`/admin/apps/${app.id}/settings`}>Check the connection</ButtonLink>}
          />
        </Card>
        {rows.length > 0 && <HiddenStoreList appId={app.id} stores={rows} canEdit={allows(grant, appKey(app.id), "edit")} />}
      </>
    );
  }

  const [charges, plans] = await billingReads;
  const { generatedAt } = answer.data;
  /* Stores taken out of tracking (test and review stores) stay in the table
     under "Hidden" but count in none of the figures. */
  const tracked = answer.data.stores.filter((store) => !hidden.ids.has(store.id));
  /* The addresses kept with each hide too, so a hidden store's plan and
     charges stay out even when the app's list leaves its row out. */
  const hiddenDomains = new Set([
    ...hidden.shopDomains,
    ...answer.data.stores.filter((store) => hidden.ids.has(store.id)).map((store) => store.domain.toLowerCase()),
  ]);
  const trackedPlans = plansWithout(plans, hiddenDomains);
  const trackedCharges = chargesWithout(charges, hiddenDomains);
  const stores = withCharges(withPlans(answer.data.stores, plans), charges);
  const summary = summarize(tracked);
  /* App-wide figures count every installed shop Shopify lists, not only the
     ones in the app's (possibly older) store list. */
  const counted = plansForSummary(tracked, trackedPlans);
  const billing = counted ? summarizeBilling(counted.plans, new Date(), { unlisted: counted.unlisted }) : null;
  /* Plan figures only when Shopify's install list was read: without it the
     shortfall is unknown, so no count is shown at all. */
  const planned = plans.status === "ok" ? billing : null;
  const charged30d = chargedWithin(trackedCharges);
  const change = percentChange(summary.searches30d, summary.previous30d);
  const rows: StoreRow[] = stores.map((store) =>
    hidden.ids.has(store.id)
      ? /* Not looked up, so no plan to show: "-" rather than "Couldn't read". */
        { ...store, billing: undefined, starred: starred.has(store.id), hidden: true }
      : { ...store, starred: starred.has(store.id), hidden: false },
  );
  /* A hidden store the app no longer lists still gets a row under Hidden,
     so it can be tracked again. */
  rows.push(...unlistedHiddenRows(hidden.records, new Set(stores.map((store) => store.id)), starred));

  return (
    <>
      <p className="-mt-3 mb-5 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
        <StatusChip tone="ok">Connected</StatusChip>
        <span>
          Figures from <LocalTime iso={generatedAt} />
        </span>
      </p>
      <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat
          label="Active stores"
          value={summary.active.toLocaleString()}
          note={summary.newThisMonth ? `+${summary.newThisMonth} this month` : undefined}
          tone="good"
        />
        <Stat
          label="Uninstalled"
          value={summary.uninstalled.toLocaleString()}
          note={summary.uninstalledThisMonth ? `${summary.uninstalledThisMonth} this month` : undefined}
        />
        <Stat
          label="Searches, 30 days"
          value={summary.searches30d.toLocaleString()}
          note={
            [change && `${change} vs the 30 before`, summary.searchesThisMonth && `+${summary.searchesThisMonth.toLocaleString()} WooCommerce this month`]
              .filter(Boolean)
              .join(" · ") || undefined
          }
          tone={change?.startsWith("-") ? "warn" : "good"}
        />
        <Stat
          label={`Quiet for ${QUIET_DAYS} days`}
          value={summary.quiet.toLocaleString()}
          note={summary.quiet ? "Installed, no searches. Worth a check." : "Every installed store is searching."}
          tone={summary.quiet ? "warn" : "muted"}
        />
      </div>
      {plans.status === "failed" && (
        <p className="mb-2 text-xs font-semibold text-amber-700">
          Couldn&rsquo;t read the store plans from Shopify: {plans.reason} Trial, paying and due figures are not shown.
        </p>
      )}
      {planned && planned.unread > 0 && (
        <p className="mb-2 text-xs font-semibold text-amber-700">
          Couldn&rsquo;t read the plan of {planned.unread} store{planned.unread === 1 ? "" : "s"}, so the trial, paying and due
          counts below may be low by that many, and no due total is shown.
        </p>
      )}
      {planned && planned.unlisted > 0 && (
        <p className="mb-2 text-xs font-semibold text-amber-700">
          {planned.unlisted} active store{planned.unlisted === 1 ? "" : "s"} in this list couldn&rsquo;t be matched to
          Shopify&rsquo;s install list by address: a very new install, or a store whose address Shopify hides, which may
          already be counted below. No due total is shown.
        </p>
      )}
      {planned && planned.undated > 0 && (
        <p className="mb-2 text-xs font-semibold text-amber-700">
          Shopify gave no next charge date or amount for {planned.undated} plan{planned.undated === 1 ? "" : "s"}, so no due
          total is shown.
        </p>
      )}
      {/* The charged card stands on the charge records alone, so it stays
          when no listed store carries billing (the last payer uninstalled). */}
      {(planned || charges.status !== "off") && (
        <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
          {planned && (
            <>
              <Stat
                label="On free trial"
                value={planned.onTrial.toLocaleString()}
                note={planned.trialsEndingSoon ? `${planned.trialsEndingSoon} end in the next ${SOON_DAYS} days` : undefined}
                tone="warn"
              />
              <Stat label="Paying" value={planned.paying.toLocaleString()} tone="good" />
              <Stat
                label={`Charges due, ${SOON_DAYS} days`}
                /* A plan with no date from Shopify may fall inside the window: the count is a floor. */
                value={`${planned.dueSoon.count.toLocaleString()}${planned.dateless ? "+" : ""}`}
                note={
                  planned.dateless
                    ? `${planned.dateless} more with no date from Shopify`
                    : planned.dueSoon.amount
                      ? `${formatMoney(planned.dueSoon.amount)} if they all go through`
                      : undefined
                }
              />
            </>
          )}
          {charged30d ? (
            <Stat
              label="Charged, 30 days"
              value={charged30d.amount ? formatMoney(charged30d.amount) : "-"}
              note={[
                `${charged30d.count}${charged30d.countComplete ? "" : "+"} store${charged30d.count === 1 && charged30d.countComplete ? "" : "s"} charged`,
                charged30d.why === "currencies" && "in more than one currency",
                charged30d.why === "unknown" && "some amounts unknown",
              ]
                .filter(Boolean)
                .join(", ")}
              tone="good"
            />
          ) : (
            <Stat
              label="Charged, 30 days"
              value="-"
              note={charges.status === "ok" ? undefined : charges.reason}
              tone={charges.status === "failed" ? "warn" : "muted"}
            />
          )}
        </div>
      )}
      <StoreTable appId={app.id} platforms={app.platforms} stores={rows} canEdit={allows(grant, appKey(app.id), "edit")} />
    </>
  );
}
