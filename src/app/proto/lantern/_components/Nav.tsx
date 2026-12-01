"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import GrowmerceMark from "@/components/proto/GrowmerceMark";
import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import { useModal } from "@/components/proto/useModal";
import { ChevronIcon, CloseIcon, MenuIcon, TOOL_ICON } from "./icons";
import { href, TOOLS } from "./routes";
import { PillA, ShopifyBag, Status } from "./ui";
import s from "./nav.module.css";

const LINKS = [
  ["Home", href.home],
  ["Growsearch", href.growsearch],
] as const;
const LINKS_AFTER = [
  ["Pricing", href.pricing],
  ["About", href.about],
] as const;

function ToolsMenu() {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const hoverOpenedAt = useRef(0);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent) {
        if (e.key !== "Escape") return;
        setOpen(false);
        // Escape hands focus back to the Tools button unless it is somewhere else on purpose.
        const active = document.activeElement;
        if (!active || active === document.body || ref.current?.contains(active)) button.current?.focus();
      } else if (!ref.current?.contains(e.target as Node)) setOpen(false);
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
        className={s.link}
        onClick={() => {
          if (performance.now() - hoverOpenedAt.current < 600) return setOpen(true);
          setOpen((o) => !o);
        }}
      >
        Tools
        <ChevronIcon className={s.chev} />
      </button>
      <div id={id} hidden={!open} className={s.menu}>
        <div className={`ln-glass ln-pop ${s.menuInner}`}>
          {TOOLS.map((t) => {
            const Icon = TOOL_ICON[t.key];
            return (
              <Link key={t.key} href={t.href} className={`${s.menuItem} ${t.status === "live" ? s.live : ""}`} onClick={() => setOpen(false)}>
                <span className={s.menuIcon}>
                  <Icon />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={s.menuName}>{t.name}</span>
                  <span className={s.menuLine}>{t.line}</span>
                </span>
                <Status live={t.status === "live"} />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function Nav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [sheet, setSheet] = useState(false);

  // Close the sheet on navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setSheet(false);
  }

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      setScrolled(window.scrollY > 80);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const closeSheet = useCallback(() => setSheet(false), []);
  const current = (to: string) => pathname === to;

  return (
    <>
      <header className={`${s.header} ${scrolled ? s.scrolled : ""}`}>
        <div className={s.bar}>
          <Link href={href.home} aria-label="Growmerce home" className={s.brand}>
            <GrowmerceMark />
            Growmerce
          </Link>

          <nav aria-label="Main" className={s.links}>
            {LINKS.map(([label, to]) => (
              <Link key={to} href={to} className={`${s.link} ${current(to) ? s.current : ""}`} aria-current={current(to) ? "page" : undefined}>
                {label}
              </Link>
            ))}
            <ToolsMenu />
            {LINKS_AFTER.map(([label, to]) => (
              <Link key={to} href={to} className={`${s.link} ${current(to) ? s.current : ""}`} aria-current={current(to) ? "page" : undefined}>
                {label}
              </Link>
            ))}
          </nav>

          <PillA small href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className={s.cta}>
            <ShopifyBag />
            Install on Shopify
          </PillA>
          <button
            type="button"
            aria-label={sheet ? "Close menu" : "Open menu"}
            aria-expanded={sheet}
            onClick={() => setSheet((v) => !v)}
            className={`${s.burger} ml-auto`}
          >
            {sheet ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </header>

      {sheet ? <Sheet onClose={closeSheet} current={current} /> : null}
    </>
  );
}

/**
 * The full-height menu sheet. `useModal` freezes the page, keeps Tab inside,
 * closes on Escape and returns focus to the burger; focus starts on Close.
 * Rendered as the header's sibling (a blurred header would be the containing
 * block for anything fixed inside it).
 */
function Sheet({ onClose, current }: { onClose: () => void; current: (to: string) => boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLButtonElement>(null);
  useModal(ref, onClose);
  useEffect(() => {
    first.current?.focus();
  }, []);
  return (
    <div ref={ref} data-lenis-prevent role="dialog" aria-modal="true" aria-label="Menu" className={`${s.sheet} ln-fade`}>
      <div className="ln-curtain" aria-hidden />
      <div className="ln-curtain ln-curtain-b" aria-hidden />
      <div className={s.sheetTop}>
        <Link href={href.home} aria-label="Growmerce home" className={s.brand} onClick={onClose}>
          <GrowmerceMark />
          Growmerce
        </Link>
        <button ref={first} type="button" aria-label="Close menu" onClick={onClose} className={s.burger} style={{ display: "grid" }}>
          <CloseIcon />
        </button>
      </div>
      <nav aria-label="Menu" className={s.sheetList}>
        {LINKS.map(([label, to]) => (
          <Link key={to} href={to} className={`${s.sheetItem} ${current(to) ? s.current : ""}`} onClick={onClose}>
            {label}
          </Link>
        ))}
        <p className={`${s.sheetItem} border-b-0 pb-1`}>Tools</p>
        <div className={s.sheetTools}>
          {TOOLS.map((t) => {
            const Icon = TOOL_ICON[t.key];
            return (
              <Link key={t.key} href={t.href} className={s.sheetTool} onClick={onClose}>
                <span className={s.menuIcon}>
                  <Icon />
                </span>
                <span className="flex-1">{t.name}</span>
                <Status live={t.status === "live"} />
              </Link>
            );
          })}
        </div>
        {LINKS_AFTER.map(([label, to]) => (
          <Link key={to} href={to} className={`${s.sheetItem} ${current(to) ? s.current : ""}`} onClick={onClose}>
            {label}
          </Link>
        ))}
      </nav>
      <div className={s.sheetCta}>
        <PillA href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className="w-full">
          <ShopifyBag />
          Install on Shopify
        </PillA>
        <Link href={href.try} className="ln-pill ln-pill-ghost w-full" onClick={onClose}>
          Try it on your store
        </Link>
      </div>
    </div>
  );
}
