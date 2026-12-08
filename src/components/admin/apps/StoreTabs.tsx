"use client";

import { useState, type ReactNode } from "react";
import { CreditCard, LayoutDashboard } from "lucide-react";

import { clsx } from "@/lib/clsx";

export type StoreTab = "dashboard" | "payments";

/**
 * The store page's two views: the app's own dashboard, as the merchant sees
 * it, and this admin's Payments. Both stay mounted, so switching back does
 * not reload the framed dashboard. The address remembers the tab (?tab=).
 */
export function StoreTabs({ initial, dashboard, payments }: { initial: StoreTab; dashboard: ReactNode; payments: ReactNode }) {
  const [tab, setTab] = useState<StoreTab>(initial);
  const tabs = [
    { key: "dashboard" as const, label: "Dashboard", icon: LayoutDashboard },
    { key: "payments" as const, label: "Payments", icon: CreditCard },
  ];

  const choose = (next: StoreTab) => {
    setTab(next);
    const url = new URL(window.location.href);
    if (next === "dashboard") url.searchParams.delete("tab");
    else url.searchParams.set("tab", next);
    window.history.replaceState(window.history.state, "", url);
  };

  return (
    <div className="space-y-3">
      <div role="tablist" aria-label="Store views" className="flex gap-1 border-b border-zinc-200">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`store-tab-${key}`}
            aria-selected={tab === key}
            aria-controls={`store-panel-${key}`}
            onClick={() => choose(key)}
            className={clsx(
              "-mb-px inline-flex items-center gap-2 border-b-2 px-3.5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-brand",
              tab === key ? "border-zinc-900 text-zinc-900" : "border-transparent text-zinc-500 hover:text-zinc-800",
            )}
          >
            <Icon aria-hidden className="size-4" />
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="store-panel-dashboard" aria-labelledby="store-tab-dashboard" hidden={tab !== "dashboard"} className="space-y-3">
        {dashboard}
      </div>
      <div role="tabpanel" id="store-panel-payments" aria-labelledby="store-tab-payments" hidden={tab !== "payments"}>
        {payments}
      </div>
    </div>
  );
}
