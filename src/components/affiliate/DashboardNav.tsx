"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import r from "./reel/reel.module.css";

/**
 * The dashboard's four tabs.
 *
 * A Client Component only because the current tab has to be derived from the
 * path, and `usePathname` is the cheapest correct way to know it — the
 * alternative is threading the pathname down from every page.
 *
 * `aria-current="page"` is what marks the current tab, for the eye (the ink
 * pill is drawn from it) and for a screen reader alike.
 */

const TABS = [
  { href: "/affiliates/dashboard", label: "Overview" },
  { href: "/affiliates/dashboard/sites", label: "Referred stores" },
  { href: "/affiliates/dashboard/earnings", label: "Earnings" },
  { href: "/affiliates/dashboard/payouts", label: "Payouts" },
  { href: "/affiliates/dashboard/settings", label: "Settings" },
];

export default function DashboardNav() {
  const pathname = usePathname();
  const nav = useRef<HTMLElement>(null);

  /* On a phone the row of tabs is wider than the screen and scrolls sideways,
     so the current one is brought into view: landing on Settings with its tab
     off the edge would show a row with nothing lit. */
  useEffect(() => {
    nav.current
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [pathname]);

  return (
    <nav ref={nav} aria-label="Dashboard" className={r.tabs}>
      {TABS.map((tab) => {
        /* Exact match for the overview, prefix for the rest — otherwise the
           first tab stays lit on every page, since every path starts with it. */
        const active =
          tab.href === "/affiliates/dashboard"
            ? pathname === tab.href
            : pathname.startsWith(tab.href);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={r.tab}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
