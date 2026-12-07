import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { StatusChip } from "@/components/admin/apps/bits";
import AppSettingsForm, { RemoveAppCard, TestAgainButton } from "@/components/admin/apps/AppSettingsForm";
import { Card, PageHeader } from "@/components/admin/ui";
import { requireAccess } from "@/lib/admin/session";
import { loadCharges } from "@/lib/apps/charges";
import { checkPlans } from "@/lib/apps/plans";
import { appSecret, checkConnection } from "@/lib/apps/connection";
import { getApp } from "@/lib/apps/store";
import { PLATFORM_LABEL, type AppRow, type Platform } from "@/lib/apps/types";
import { allows, appKey, APP_SETTINGS } from "@/lib/team/permissions";

export const metadata: Metadata = { title: "App settings" };

export default async function AppSettingsPage({ params }: PageProps<"/admin/apps/[appId]/settings">) {
  const { grant } = await requireAccess(APP_SETTINGS);
  const app = await getApp((await params).appId);
  if (!app) notFound();
  const canEdit = allows(grant, APP_SETTINGS, "edit");

  return (
    <>
      <PageHeader
        /* Settings can be open to a role that cannot see the app's stores; their way back is Your apps. */
        back={allows(grant, appKey(app.id)) ? { href: `/admin/apps/${app.id}`, label: app.name } : { href: "/admin/apps", label: "Your apps" }}
        title="App settings"
        description={`How the admin finds ${app.name} and proves it's you.`}
      />
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <AppSettingsForm app={app} readOnly={!canEdit} />
        <div className="space-y-5">
          <Card title="Connection check" description="Runs each time this page opens.">
            <Suspense fallback={<p className="text-sm text-zinc-500">Asking {app.name}… A sleeping app can take up to a minute.</p>}>
              <ConnectionCheck app={app} />
            </Suspense>
            {app.platforms.includes("shopify") && (
              <Suspense fallback={<p className="mt-2 text-sm text-zinc-500">Asking Shopify for charge records…</p>}>
                <ChargesCheck app={app} />
                <PlansCheck app={app} />
              </Suspense>
            )}
            <div className="mt-3">
              <TestAgainButton />
            </div>
          </Card>
          {canEdit && <RemoveAppCard app={app} />}
        </div>
      </div>
    </>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-zinc-100 py-2.5 text-[13px] last:border-0">
      <span className="text-zinc-700">{label}</span>
      {children}
    </div>
  );
}

async function ConnectionCheck({ app }: { app: AppRow }) {
  if (!appSecret(app)) {
    return (
      <div>
        <Row label="Secret set here">
          <StatusChip tone="bad">No</StatusChip>
        </Row>
        <p className="mt-2 text-xs leading-relaxed text-zinc-500">
          Set <code className="font-mono">{app.secretEnv}</code> on this site, and the same value on {app.name}, then
          redeploy.
        </p>
      </div>
    );
  }

  const { answer, ms } = await checkConnection(app);

  if (!answer.ok) {
    return (
      <div>
        <Row label="Secret set here">
          <StatusChip tone="ok">Yes</StatusChip>
        </Row>
        <Row label="App answers">
          <StatusChip tone="bad">No</StatusChip>
        </Row>
        <p className="mt-2 text-xs leading-relaxed text-red-700">{answer.error}</p>
      </div>
    );
  }

  const { stores } = answer.data;
  const dashboards = [...new Set(stores.filter((store) => store.dashboard).map((store) => store.platform))];
  return (
    <div>
      <Row label="Secret set here">
        <StatusChip tone="ok">Yes</StatusChip>
      </Row>
      <Row label="App answers">
        <StatusChip tone="ok">Yes · {ms.toLocaleString()} ms</StatusChip>
      </Row>
      <Row label="Store list">
        <StatusChip tone="ok">
          {stores.length} store{stores.length === 1 ? "" : "s"}
        </StatusChip>
      </Row>
      <Row label="Dashboards">
        {dashboards.length ? (
          <StatusChip tone="ok">
            {dashboards.map((platform) => PLATFORM_LABEL[platform as Platform] ?? platform).join(", ")}
          </StatusChip>
        ) : (
          <StatusChip tone="off">None yet</StatusChip>
        )}
      </Row>
    </div>
  );
}

/** Whether the Partner API answers for this app: a fresh read, so a new token or app id shows at once. */
async function ChargesCheck({ app }: { app: AppRow }) {
  const charges = await loadCharges(app, { fresh: true });
  return (
    <div className="border-t border-zinc-100">
      <Row label="Charge records">
        {charges.status === "ok" ? (
          <StatusChip tone="ok">
            Yes · {charges.count.toLocaleString()} charge{charges.count === 1 ? "" : "s"}
          </StatusChip>
        ) : (
          <StatusChip tone={charges.status === "failed" && !charges.busy ? "bad" : "off"}>
            {charges.status === "failed" ? (charges.busy ? "Busy" : "No") : "Off"}
          </StatusChip>
        )}
      </Row>
      {charges.status !== "ok" && (
        <p className={charges.status === "failed" && !charges.busy ? "mt-1 text-xs leading-relaxed text-red-700" : "mt-1 text-xs leading-relaxed text-zinc-500"}>
          {charges.reason}
        </p>
      )}
    </div>
  );
}

/** Whether the Partner API client can read the app's install history and a plan: both need Manage apps, and either can fail alone. */
async function PlansCheck({ app }: { app: AppRow }) {
  const check = await checkPlans(app);
  return (
    <div className="border-t border-zinc-100">
      <Row label="Plan lookups">
        {check.status === "ok" ? (
          <StatusChip tone={check.checked ? "ok" : "off"}>
            {check.checked ? "Yes" : "Not tried"} · {check.installed.toLocaleString()} installed
          </StatusChip>
        ) : (
          <StatusChip tone={check.status === "failed" ? "bad" : "off"}>
            {check.status === "failed" ? "No" : check.status === "busy" ? "Busy" : "Off"}
          </StatusChip>
        )}
      </Row>
      {check.status === "ok" && !check.checked && (
        <p className="mt-1 text-xs leading-relaxed text-zinc-500">No store has the app installed, so no plan could be looked up yet.</p>
      )}
      {check.status !== "ok" && (
        <p className={check.status === "failed" ? "mt-1 text-xs leading-relaxed text-red-700" : "mt-1 text-xs leading-relaxed text-zinc-500"}>
          {check.reason}
        </p>
      )}
    </div>
  );
}
