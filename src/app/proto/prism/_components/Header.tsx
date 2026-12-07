"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import GrowmerceMark from "@/components/proto/GrowmerceMark";
import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import { useModal } from "@/components/proto/useModal";
import s from "../prism.module.css";
import { ChevronIcon, CloseIcon, MenuIcon } from "./icons";
import { href, TOOLS_MENU } from "./nav";

/** The Tools menu: hover or click opens it; Escape (focus back on the button), an outside click or tabbing away closes it. */
function ToolsMenu() {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const hoverOpenedAt = useRef(0);

  useEffect(() => {
    if (!open) return;
    const onMouse = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      /* Escape must not drop focus on <body>: hand it back to the button. */
      if (ref.current?.contains(document.activeElement)) button.current?.focus();
    };
    document.addEventListener("mousedown", onMouse);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onMouse);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={ref}
      className={s.menuWrap}
      onMouseEnter={() => {
        window.clearTimeout(timer.current);
        if (!open) hoverOpenedAt.current = performance.now();
        setOpen(true);
      }}
      onMouseLeave={() => {
        timer.current = window.setTimeout(() => setOpen(false), 160);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        className={`${s.navLink} ${open ? s.navLinkOpen : ""}`}
        onClick={() => {
          if (performance.now() - hoverOpenedAt.current < 600) return setOpen(true);
          setOpen((o) => !o);
        }}
      >
        Tools
        <ChevronIcon />
      </button>
      {open ? (
        <div id={id} className={s.menu}>
          {TOOLS_MENU.map((t) => (
            <Link key={t.full} href={t.href} className={s.menuItem} onClick={() => setOpen(false)}>
              <span className={s.menuText}>
                {t.full}
                <small>{t.desc}</small>
              </span>
              <span className={`${s.tag} ${t.status === "live" ? s.tagLive : ""}`}>{t.status}</span>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/**
 * The mobile sheet. A sibling of the header, never its child: the header's
 * backdrop-filter would make it the containing block for anything fixed.
 * useModal gives it the scroll lock, the focus trap, Escape, and focus back
 * on the burger when it closes.
 */
function Sheet({ pathname, onClose }: { pathname: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useModal(ref, onClose);
  const page = (label: string, to: string) => (
    <Link key={to} href={to} className={s.sheetLink} onClick={onClose}>
      {label}
      {pathname === to ? <span className={s.tag}>Here</span> : null}
    </Link>
  );
  return (
    <div ref={ref} data-lenis-prevent role="dialog" aria-modal="true" aria-label="Menu" className={s.sheet}>
      {page("Home", href.home)}
      {page("Growsearch", href.growsearch)}
      <div className={s.sheetLink} style={{ paddingBottom: 6, borderBottom: 0 }} aria-hidden>
        Tools
      </div>
      <div className={s.sheetTools}>
        {TOOLS_MENU.map((t) => (
          <Link key={t.full} href={t.href} className={s.sheetTool} onClick={onClose}>
            {t.full}
            <span className={`${s.tag} ${t.status === "live" ? s.tagLive : ""}`}>{t.status}</span>
          </Link>
        ))}
      </div>
      {page("Pricing", href.pricing)}
      {page("About", href.about)}
      <div className={s.sheetCta}>
        <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className={`${s.pill} ${s.pillLg}`}>
          Install Growsearch
        </a>
        <Link href={href.try} className={`${s.pill} ${s.pillGhost} ${s.pillLg}`} onClick={onClose}>
          Try it on your store
        </Link>
      </div>
    </div>
  );
}

export default function Header() {
  const pathname = usePathname();
  const [floating, setFloating] = useState(false);
  const [sheet, setSheet] = useState(false);
  const closeSheet = useCallback(() => setSheet(false), []);

  // Close the sheet on navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setSheet(false);
  }

  useEffect(() => {
    const on = () => setFloating(window.scrollY > 80);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const link = (label: string, to: string) => (
    <Link href={to} className={`${s.navLink} ${pathname === to ? s.navLinkOn : ""}`} aria-current={pathname === to ? "page" : undefined}>
      {label}
    </Link>
  );

  return (
    <>
      <header className={`${s.nav} ${floating || sheet ? s.navFloating : ""}`}>
        <Link href={href.home} className={s.brand} aria-label="Growmerce home">
          <GrowmerceMark />
          Growmerce
        </Link>
        <nav aria-label="Main" className={s.navLinks}>
          {link("Home", href.home)}
          {link("Growsearch", href.growsearch)}
          <ToolsMenu />
          {link("Pricing", href.pricing)}
          {link("About", href.about)}
        </nav>
        <div className={s.navRight}>
          <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className={s.pill}>
            <span className={s.ctaLong}>Install Growsearch</span>
            <span className={s.ctaShort}>Install</span>
          </a>
          <button
            type="button"
            className={s.burger}
            aria-label={sheet ? "Close menu" : "Open menu"}
            aria-expanded={sheet}
            onClick={() => setSheet((v) => !v)}
          >
            {sheet ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </header>

      {sheet ? <Sheet pathname={pathname} onClose={closeSheet} /> : null}
    </>
  );
}
