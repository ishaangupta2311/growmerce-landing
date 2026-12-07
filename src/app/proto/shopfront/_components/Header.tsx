"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import GrowmerceMark from "@/components/proto/GrowmerceMark";
import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import { GROWSEARCH_MENU, RESOURCES_MENU, href, type NavItem } from "./nav";
import { useDemoModal } from "./DemoModal";
import { lockScroll } from "@/components/proto/scroll";
import { Bag, ChevronDown, Close, Menu } from "./icons";
import styles from "../shopfront.module.css";

/**
 * 72px of paper; after 24px of scroll it compacts to 60px, 85% paper with a
 * blur and a line underneath. Two simple two-column dropdowns, no imagery.
 * On phones: mark, Install, and a hamburger that opens a full-height sheet.
 */
export default function Header() {
  const [compact, setCompact] = useState(false);
  /* The sheet remembers the path it opened on, so a navigation closes it
     without an effect. */
  const [sheetPath, setSheetPath] = useState<string | null>(null);
  const pathname = usePathname();
  const sheet = sheetPath === pathname;
  const setSheet = (open: boolean) => setSheetPath(open ? pathname : null);

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock the page behind the sheet; Escape closes it.
  useEffect(() => {
    if (!sheet) return;
    const unlock = lockScroll();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheetPath(null);
    window.addEventListener("keydown", onKey);
    return () => {
      unlock();
      window.removeEventListener("keydown", onKey);
    };
  }, [sheet]);

  const { open } = useDemoModal();

  /* The sheet is the header's sibling: once compact, the header has a
     backdrop-filter, which makes it the containing block for any `fixed`
     child and shrank the sheet to the header's own height. */
  return (
    <>
    <header className={styles.header} data-compact={compact}>
      <div className="wrap flex w-full items-center gap-7">
        <Link href={href.home} className="flex items-center gap-2.5 text-[17px] font-semibold tracking-[-0.01em] text-(--ink)" aria-label="Growmerce home">
          <GrowmerceMark className="size-[26px]" />
          Growmerce
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          <Dropdown label="Growsearch" items={GROWSEARCH_MENU} two />
          <Link href={href.pricing} className={styles.navLink} aria-current={pathname === href.pricing ? "page" : undefined}>
            Pricing
          </Link>
          <Link href={href.compare} className={styles.navLink} aria-current={pathname === href.compare ? "page" : undefined}>
            Compare
          </Link>
          <Dropdown label="Resources" items={RESOURCES_MENU} two />
        </nav>

        <div className="ml-auto flex items-center gap-2.5">
          <button type="button" className="btn btn-secondary btn-sm hidden lg:inline-flex" onClick={() => open("header")}>
            See demo
          </button>
          <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
            <Bag className="hidden sm:block" />
            <span className="hidden sm:inline">Install on Shopify</span>
            <span className="sm:hidden">Install</span>
          </a>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-[10px] text-(--ink) hover:bg-(--paper-deep) lg:hidden"
            aria-label="Open menu"
            aria-expanded={sheet}
            onClick={() => setSheet(true)}
          >
            <Menu />
          </button>
        </div>
      </div>

    </header>
      {sheet ? <Sheet onClose={() => setSheet(false)} onDemo={() => { setSheet(false); open("menu"); }} /> : null}
    </>
  );
}

function Dropdown({ label, items, two }: { label: string; items: NavItem[]; two?: boolean }) {
  const [openState, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<number | null>(null);
  // When hovering opened it a moment ago, the click that follows keeps it open.
  const hoverOpenedAt = useRef(0);
  const { open: openDemo } = useDemoModal();

  const show = useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current);
    setOpen((o) => {
      if (!o) hoverOpenedAt.current = performance.now();
      return true;
    });
  }, []);
  const hide = useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(false), 140);
  }, []);

  useEffect(() => {
    if (!openState) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
    };
  }, [openState]);

  return (
    <div ref={ref} className="relative" onMouseEnter={show} onMouseLeave={hide} onBlur={(e) => { if (!ref.current?.contains(e.relatedTarget as Node)) setOpen(false); }}>
      <button type="button" className={styles.navLink} aria-expanded={openState} aria-haspopup="true" onClick={() => (performance.now() - hoverOpenedAt.current < 600 ? setOpen(true) : setOpen((o) => !o))}>
        {label}
        <ChevronDown size={14} className="opacity-70" />
      </button>
      {openState ? (
        <div className={`${styles.menu} ${two ? styles.two : ""}`} role="menu" onMouseEnter={show} onMouseLeave={hide}>
          {items.map((it) =>
            it.demo ? (
              <button key={it.label} type="button" role="menuitem" className={styles.menuItem} onClick={() => { setOpen(false); openDemo("nav"); }}>
                <b>{it.label}</b>
                <span>{it.note}</span>
              </button>
            ) : (
              <Link key={it.label} href={it.href!} role="menuitem" className={styles.menuItem} onClick={() => setOpen(false)}>
                <b>{it.label}</b>
                <span>{it.note}</span>
              </Link>
            ),
          )}
        </div>
      ) : null}
    </div>
  );
}

function Sheet({ onClose, onDemo }: { onClose: () => void; onDemo: () => void }) {
  return (
    <div className={styles.sheet} role="dialog" aria-modal="true" aria-label="Menu" data-lenis-prevent>
      <div className="flex h-16 items-center justify-between">
        <Link href={href.home} className="flex items-center gap-2.5 text-[17px] font-semibold text-(--ink)" onClick={onClose}>
          <GrowmerceMark className="size-[26px]" />
          Growmerce
        </Link>
        <button type="button" className="grid size-10 place-items-center rounded-[10px] text-(--ink)" aria-label="Close menu" onClick={onClose}>
          <Close />
        </button>
      </div>

      <div className={styles.sheetGroup}>
        <p className="eyebrow text-(--ink-3)">Growsearch</p>
        <div className="mt-2">
          {GROWSEARCH_MENU.map((it) =>
            it.demo ? (
              <button key={it.label} type="button" className={styles.sheetSub} onClick={onDemo}>
                {it.label}
              </button>
            ) : (
              <Link key={it.label} href={it.href!} className={styles.sheetSub} onClick={onClose}>
                {it.label}
              </Link>
            ),
          )}
        </div>
      </div>
      <div className={styles.sheetGroup}>
        <Link href={href.pricing} className={styles.sheetLink} onClick={onClose}>
          Pricing
        </Link>
        <Link href={href.compare} className={styles.sheetLink} onClick={onClose}>
          Compare
        </Link>
      </div>
      <div className={styles.sheetGroup}>
        <p className="eyebrow text-(--ink-3)">Resources</p>
        <div className="mt-2">
          {RESOURCES_MENU.map((it) => (
            <Link key={it.label} href={it.href!} className={styles.sheetSub} onClick={onClose}>
              {it.label}
            </Link>
          ))}
          <Link href={href.contact} className={styles.sheetSub} onClick={onClose}>
            Contact
          </Link>
        </div>
      </div>

      <div className="mt-auto flex flex-col gap-3 pt-6">
        <button type="button" className="btn btn-secondary w-full" onClick={onDemo}>
          See demo
        </button>
        <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full">
          <Bag /> Install on Shopify
        </a>
      </div>
    </div>
  );
}
