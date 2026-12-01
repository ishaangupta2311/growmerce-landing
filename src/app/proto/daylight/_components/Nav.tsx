"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import GrowmerceMark from "@/components/proto/GrowmerceMark";
import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import { useModal } from "@/components/proto/useModal";
import { Arrow, Chevron, Cross } from "./icons";
import { href, TOOLS } from "./links";
import styles from "../daylight.module.css";

export function Wordmark() {
  return (
    <span className={styles.brand}>
      <GrowmerceMark />
      Growmerce
    </span>
  );
}

function ToolsMenu({ onNavigate }: { onNavigate: () => void }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const hoverOpenedAt = useRef(0);

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    /* Escape closes the menu and hands focus back to the button that owns it. */
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={ref}
      className={styles.menu}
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
        className={styles.link}
        onClick={() => {
          if (performance.now() - hoverOpenedAt.current < 600) return setOpen(true);
          setOpen((o) => !o);
        }}
      >
        Tools
        <Chevron />
      </button>
      <div id={id} hidden={!open} className={`${styles.menuPanel} ${styles.fade}`}>
        {TOOLS.map((t) => (
          <Link
            key={t.name}
            href={t.href}
            className={styles.menuItem}
            onClick={() => {
              setOpen(false);
              onNavigate();
            }}
          >
            {t.name}
            <small className={t.live ? styles.live : undefined}>{t.live ? "live" : "soon"}</small>
          </Link>
        ))}
      </div>
    </div>
  );
}

const LINKS: { label: string; to: string }[] = [
  { label: "Home", to: href.home },
  { label: "Growsearch", to: href.growsearch },
];
const LINKS_AFTER: { label: string; to: string }[] = [
  { label: "Pricing", to: href.pricing },
  { label: "About", to: href.about },
];

/**
 * The mobile menu. Mounted only while open, so useModal captures the burger
 * as the opener, traps Tab inside, closes on Escape, locks the page behind
 * it and hands focus back when it goes.
 */
function Sheet({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useModal(ref, onClose);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
  }, []);
  return (
    <div ref={ref} data-lenis-prevent role="dialog" aria-modal="true" aria-label="Menu" className={`${styles.sheet} ${styles.fade}`}>
      {[...LINKS].map((l) => (
        <Link key={l.label} href={l.to} className={styles.sheetLink} onClick={onClose}>
          {l.label}
        </Link>
      ))}
      <div className={styles.sheetLink} style={{ borderBottom: 0, paddingBottom: 6 }}>
        Tools
      </div>
      {TOOLS.map((t) => (
        <Link key={t.name} href={t.href} className={styles.sheetSub} onClick={onClose}>
          {t.name}
          <small style={t.live ? { color: "var(--dl-rose-ink)" } : undefined}>{t.live ? "live" : "soon"}</small>
        </Link>
      ))}
      {LINKS_AFTER.map((l) => (
        <Link key={l.label} href={l.to} className={styles.sheetLink} onClick={onClose}>
          {l.label}
        </Link>
      ))}
      <div className={styles.sheetCta}>
        <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className={styles.pill}>
          Try it free <Arrow />
        </a>
        <Link href={href.try} className={`${styles.outline} ${styles.outlineLg}`} onClick={onClose}>
          Try it on your store
        </Link>
      </div>
    </div>
  );
}

export default function Nav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [sheet, setSheet] = useState(false);
  const closeSheet = useCallback(() => setSheet(false), []);

  /* Close the sheet on navigation. */
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setSheet(false);
  }

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        setScrolled(window.scrollY > 80);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const plain = ({ label, to }: { label: string; to: string }) => (
    <Link key={label} href={to} className={`${styles.link} ${pathname === to ? styles.active : ""}`} aria-current={pathname === to ? "page" : undefined}>
      {label}
    </Link>
  );

  return (
    <>
      <header className={`${styles.header} ${scrolled ? styles.scrolled : ""}`}>
        <div className={`${styles.wrap} ${styles.headerIn}`}>
          <Link href={href.home} aria-label="Growmerce home" style={{ justifySelf: "start" }}>
            <Wordmark />
          </Link>
          <nav aria-label="Main" className={styles.links}>
            {LINKS.map(plain)}
            <ToolsMenu onNavigate={() => {}} />
            {LINKS_AFTER.map(plain)}
          </nav>
          <div className={styles.headerRight}>
            <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className={`${styles.outline} ${styles.headerCta}`}>
              Try it free <Arrow />
            </a>
            <button type="button" aria-label={sheet ? "Close menu" : "Open menu"} aria-expanded={sheet} onClick={() => setSheet((s) => !s)} className={styles.burger}>
              {sheet ? (
                <Cross />
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                  <path d="M4 8h16M4 16h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {sheet ? <Sheet onClose={closeSheet} /> : null}
    </>
  );
}
