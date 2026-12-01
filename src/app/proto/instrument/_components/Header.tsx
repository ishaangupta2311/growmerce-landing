"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import GrowmerceMark from "@/components/proto/GrowmerceMark";
import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import { useDemoModal } from "./DemoModal";
import { lockScroll } from "./SmoothScroll";
import { GROWSEARCH_MENU, RESOURCES_MENU, href, type NavItem } from "./nav";

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 12 12"
      className={`size-3 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
    >
      <path d="m3 4.5 3 3 3-3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <GrowmerceMark className="size-[22px]" />
      <span className="display text-[19px] tracking-[-0.02em]">Growmerce</span>
    </span>
  );
}

function MenuItem({ item, onPick }: { item: NavItem; onPick: () => void }) {
  const { open } = useDemoModal();
  const inner = (
    <>
      <span className="block text-[14.5px] text-(--text)">{item.label}</span>
      {item.note ? <span className="mt-0.5 block text-[13px] leading-snug text-(--muted)">{item.note}</span> : null}
    </>
  );
  const cls = "block w-full rounded-[8px] px-3 py-2.5 text-left transition-colors hover:bg-(--surface)";
  if (item.demo)
    return (
      <button
        type="button"
        className={cls}
        onClick={() => {
          onPick();
          open("nav");
        }}
      >
        {inner}
      </button>
    );
  return (
    <Link href={item.href!} className={cls} onClick={onPick}>
      {inner}
    </Link>
  );
}

function Dropdown({ label, items }: { label: string; items: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  // When the pointer opened it, a click that follows must not close it.
  const hoverOpenedAt = useRef(0);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={() => {
        window.clearTimeout(timer.current);
        if (!open) hoverOpenedAt.current = performance.now();
        setOpen(true);
      }}
      onMouseLeave={() => {
        timer.current = window.setTimeout(() => setOpen(false), 140);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          if (performance.now() - hoverOpenedAt.current < 600) return setOpen(true);
          setOpen((o) => !o);
        }}
        className="inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-[14.5px] text-(--text-2) transition-colors hover:text-(--text)"
      >
        {label}
        <Chevron open={open} />
      </button>
      <div
        id={id}
        hidden={!open}
        className="absolute top-full left-0 w-[340px] pt-2"
      >
        <div className="rounded-[12px] border border-(--border) bg-(--stage-2) p-2 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] fade">
          {items.map((item) => (
            <MenuItem key={item.label} item={item} onPick={() => setOpen(false)} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Header() {
  const [sheet, setSheet] = useState(false);
  const pathname = usePathname();
  const { open } = useDemoModal();

  // Close the sheet on navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setSheet(false);
  }

  useEffect(() => {
    if (!sheet) return;
    const unlock = lockScroll();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    window.addEventListener("keydown", onKey);
    return () => {
      unlock();
      window.removeEventListener("keydown", onKey);
    };
  }, [sheet]);

  const plain = (label: string, to: string) => (
    <Link
      href={to}
      className={`inline-flex h-9 items-center rounded-md px-3 text-[14.5px] transition-colors hover:text-(--text) ${
        pathname === to ? "text-(--text)" : "text-(--text-2)"
      }`}
    >
      {label}
    </Link>
  );

  /* The sheet is the header's sibling, not its child: the header's
     backdrop-filter makes it the containing block for anything `fixed`
     inside it, which squeezed the sheet into the header's own 64px. */
  return (
    <>
    <header className="sticky top-0 z-50 border-b border-(--hair) bg-(--stage)/80 backdrop-blur-[10px]">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-6 px-5 sm:px-10">
        <Link href={href.home} aria-label="Growmerce home" className="shrink-0">
          <Wordmark />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          <Dropdown label="Growsearch" items={GROWSEARCH_MENU} />
          {plain("Pricing", href.pricing)}
          {plain("Compare", href.compare)}
          <Dropdown label="Resources" items={RESOURCES_MENU} />
        </nav>

        <div className="ml-auto flex items-center gap-2.5">
          <Link href={href.try} className="btn btn-ghost hidden h-[38px] px-4 md:inline-flex">
            Try it on your store
          </Link>
          <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className="btn btn-signal h-[38px] px-4">
            <span className="sm:hidden">Install</span>
            <span className="hidden sm:inline">Install on Shopify</span>
          </a>
          <button
            type="button"
            aria-label={sheet ? "Close menu" : "Open menu"}
            aria-expanded={sheet}
            onClick={() => setSheet((s) => !s)}
            className="grid size-[38px] place-items-center rounded-[8px] border border-(--border) text-(--text) lg:hidden"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              {sheet ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M4 8h16M4 16h16" />}
            </svg>
          </button>
        </div>
      </div>
    </header>

      {sheet ? (
        <div
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-x-0 top-16 bottom-0 z-50 overflow-y-auto overscroll-contain border-t border-(--hair) bg-(--stage-2) px-5 pt-4 pb-10 lg:hidden fade"
        >
          <p className="label px-3 pt-2 pb-3 text-(--muted)">Growsearch</p>
          {GROWSEARCH_MENU.map((i) => (
            <MenuItem key={i.label} item={i} onPick={() => setSheet(false)} />
          ))}
          <div className="my-4 h-px bg-(--hair)" />
          <MenuItem item={{ label: "Pricing", href: href.pricing, note: "From $49 a month, 14-day trial" }} onPick={() => setSheet(false)} />
          <MenuItem item={{ label: "Compare", href: href.compare, note: "Same query, two instruments" }} onPick={() => setSheet(false)} />
          <div className="my-4 h-px bg-(--hair)" />
          <p className="label px-3 pt-2 pb-3 text-(--muted)">Resources</p>
          {RESOURCES_MENU.map((i) => (
            <MenuItem key={i.label} item={i} onPick={() => setSheet(false)} />
          ))}
          <div className="mt-6 grid gap-2.5">
            <Link href={href.try} className="btn btn-ghost w-full">
              Try it on your store
            </Link>
            <button
              type="button"
              className="btn btn-ghost w-full"
              onClick={() => {
                setSheet(false);
                open("mobile-nav");
              }}
            >
              Get the demo store password
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
