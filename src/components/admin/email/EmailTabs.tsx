"use client";

import { useState, type ReactNode } from "react";
import { Bell, Mail, Megaphone, Store } from "lucide-react";

import { clsx } from "@/lib/clsx";

import type { EmailTab } from "./tabs";

const TABS: { key: EmailTab; label: string; icon: typeof Mail }[] = [
  { key: "automatic", label: "Automatic", icon: Mail },
  { key: "campaigns", label: "Campaigns", icon: Megaphone },
  { key: "stores", label: "Stores", icon: Store },
  { key: "alerts", label: "Team alerts", icon: Bell },
];

/**
 * The Merchant email page's four views. All stay mounted, so a half-written
 * campaign survives a look at another tab. The address remembers the tab (?tab=).
 */
export function EmailTabs({ initial, panels }: { initial: EmailTab; panels: Record<EmailTab, ReactNode> }) {
  const [tab, setTab] = useState<EmailTab>(initial);

  const choose = (next: EmailTab) => {
    setTab(next);
    const url = new URL(window.location.href);
    if (next === "automatic") url.searchParams.delete("tab");
    else url.searchParams.set("tab", next);
    window.history.replaceState(null, "", url);
  };

  return (
    <div className="space-y-4">
      <div role="tablist" aria-label="Merchant email" className="flex gap-1 overflow-x-auto border-b border-zinc-200">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`email-tab-${key}`}
            aria-selected={tab === key}
            aria-controls={`email-panel-${key}`}
            onClick={() => choose(key)}
            className={clsx(
              "-mb-px flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-semibold transition-colors",
              tab === key ? "border-brand text-zinc-900" : "border-transparent text-zinc-500 hover:text-zinc-800",
            )}
          >
            <Icon className="size-4" />
            {label}
          </button>
        ))}
      </div>
      {TABS.map(({ key }) => (
        <div
          key={key}
          role="tabpanel"
          id={`email-panel-${key}`}
          aria-labelledby={`email-tab-${key}`}
          hidden={tab !== key}
        >
          {panels[key]}
        </div>
      ))}
    </div>
  );
}
