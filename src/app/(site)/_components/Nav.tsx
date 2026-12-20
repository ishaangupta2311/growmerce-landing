"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import GrowmerceLogo from "@/components/proto/GrowmerceLogo";
import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import { useModal } from "@/components/proto/useModal";
import { ChevronIcon, CloseIcon } from "./icons";
import { NAV_ITEMS, TOOLS, href } from "./data";
import ProductsMenu, { Platforms, ProductTile, Status } from "./ProductsMenu";
import { REEL_NAV, REEL_TOOLS, isCurrent, isReel, isWithin, reelHref } from "./reel";
import pm from "./products.module.css";
import s from "./ember.module.css";

type Tone = "poster" | "bone" | "ink";

/**
 * Sticky nav, skinned per surface: sand on the poster, ink on bone sections,
 * vermilion for the current item on ink sections. Sections declare their
 * surface with `data-em-tone`; the band under the header decides.
 * After 80px it shrinks and takes a warm glass background.
 */
export default function Nav({ here }: { here?: string }) {
  /* The page that is showing. A page reached through a rewrite says which it
     is (`here`): the browser's path there is not the page's (see SiteShell). */
  const route = usePathname();
  const pathname = here ?? route;
  const [tone, setTone] = useState<Tone>("poster");
  const [scrolled, setScrolled] = useState(false);
  const [sheet, setSheet] = useState(false);
  const closeSheet = useCallback(() => setSheet(false), []);
  const reel = isReel(pathname);
  const reelHome = reelHref.home;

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
      const y = 40;
      let next: Tone = "poster";
      /* Later surfaces paint over earlier ones (the Agent's sheets slide up
         over the scene before), so the last one under the header decides. */
      for (const el of Array.from(document.querySelectorAll<HTMLElement>("[data-em-tone]")).reverse()) {
        const r = el.getBoundingClientRect();
        if (r.top <= y && r.bottom > y) {
          next = (el.dataset.emTone as Tone) ?? "poster";
          break;
        }
      }
      setTone(next);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    // Fonts and images settle the layout a moment after navigation.
    const t = window.setTimeout(read, 300);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
    };
  }, [pathname]);

  const current = (to: string) => isCurrent(pathname, to);

  return (
    <>
      <header className={s.nav} data-tone={sheet ? "poster" : tone} data-scrolled={scrolled && !sheet}>
        <div className={s.navBg} aria-hidden />
        <div className={s.navIn}>
          <Link href={reel ? reelHome : href.home} aria-label="Growmerce home" className={s.brand}>
            <GrowmerceLogo className={s.brandMark} />
          </Link>

          {reel ? (
            <nav aria-label="Main" className={s.links}>
              <Link href={reelHome} className={`${s.link} ${current(reelHome) ? s.linkCur : ""}`} aria-current={current(reelHome) ? "page" : undefined}>
                Home
              </Link>
              <ProductsMenu here={pathname} />
              {REEL_NAV.map((it) => {
                const on = it.within ? isWithin(pathname, it.href) : current(it.href);
                return (
                  <Link key={it.name} href={it.href} className={`${s.link} ${on ? s.linkCur : ""}`} aria-current={on ? "page" : undefined}>
                    {it.name}
                  </Link>
                );
              })}
            </nav>
          ) : (
            <nav aria-label="Main" className={s.links}>
              {NAV_ITEMS.slice(0, 2).map((it) => (
                <Link key={it.href} href={it.href} className={`${s.link} ${current(it.href) ? s.linkCur : ""}`} aria-current={current(it.href) ? "page" : undefined}>
                  {it.label}
                </Link>
              ))}
              <ToolsMenu />
              {NAV_ITEMS.slice(2).map((it) => (
                <Link key={it.href} href={it.href} className={`${s.link} ${current(it.href) ? s.linkCur : ""}`} aria-current={current(it.href) ? "page" : undefined}>
                  {it.label}
                </Link>
              ))}
            </nav>
          )}

          <div className={s.navEnd}>
            {reel ? (
              <Link href={reelHref.agent} className={s.navCta}>
                <span className={s.navCtaShort}>See Agent</span>
                <span className={s.navCtaLong}>See Growmerce Agent</span>
              </Link>
            ) : (
              <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className={s.navCta}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/img/logos/shopify-bag.svg" alt="" width={15} height={17} />
                <span className={s.navCtaShort}>Install</span>
                <span className={s.navCtaLong}>Install on Shopify</span>
              </a>
            )}
            <button type="button" className={s.burger} aria-label={sheet ? "Close menu" : "Open menu"} aria-expanded={sheet} aria-controls="em-sheet" onClick={() => setSheet((v) => !v)}>
              {sheet ? (
                <CloseIcon />
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                  <path d="M4 8h16M4 16h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {sheet ? reel ? <ReelSheet home={reelHome} here={pathname} onClose={closeSheet} /> : <Sheet onClose={closeSheet} /> : null}
    </>
  );
}

/**
 * The mobile menu, rendered as the header's sibling (the header's
 * backdrop-filter would otherwise be its containing block). Mounted only
 * while open, so useModal captures the burger as the opener, keeps Tab
 * inside, closes on Escape, locks the page behind it and hands focus back
 * when it goes.
 */
function Sheet({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useModal(ref, onClose);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
  }, []);
  return (
    <div ref={ref} id="em-sheet" role="dialog" aria-modal="true" aria-label="Menu" className={s.sheet}>
      <ul className={s.sheetList}>
        {NAV_ITEMS.slice(0, 2).map((it, i) => (
          <li key={it.href}>
            <Link href={it.href} className={s.sheetItem} onClick={onClose}>
              {it.label}
              <span className={s.mono}>0{i + 1}</span>
            </Link>
          </li>
        ))}
        <li>
          <div className={s.sheetItem}>
            Tools
            <span className={s.mono}>03</span>
          </div>
          <ul className={s.sheetSub}>
            {TOOLS.map((t) => (
              <li key={t.key}>
                <Link href={t.href} onClick={onClose}>
                  {t.name}
                  <span className={`${s.menuTag} ${t.status === "Live" ? s.menuLive : ""}`}>{t.status}</span>
                </Link>
              </li>
            ))}
          </ul>
        </li>
        {NAV_ITEMS.slice(2).map((it, i) => (
          <li key={it.href}>
            <Link href={it.href} className={s.sheetItem} onClick={onClose}>
              {it.label}
              <span className={s.mono}>0{i + 4}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className={s.sheetFoot}>
        <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className={s.pill}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/logos/shopify-bag.svg" alt="" width={15} height={17} />
          Install on Shopify
        </a>
        <div className={s.meta}>
          <b>Growmerce</b>Ecommerce AI studio
        </div>
      </div>
    </div>
  );
}

function ToolsMenu() {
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
        className={s.link}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          if (performance.now() - hoverOpenedAt.current < 600) return setOpen(true);
          setOpen((o) => !o);
        }}
      >
        Tools
        <ChevronIcon className={s.chev} />
      </button>
      {open ? (
        <div id={id} className={s.menuPanel}>
          {TOOLS.map((t) => (
            <Link key={t.key} href={t.href} className={s.menuItem} onClick={() => setOpen(false)}>
              {t.name}
              <span className={`${s.menuTag} ${t.status === "Live" ? s.menuLive : ""}`}>{t.status}</span>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** The mobile menu for the round 4 pages: home, the apps under Products, then the site's other pages. */
function ReelSheet({ home, here, onClose }: { home: string; here: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useModal(ref, onClose);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
  }, []);
  return (
    <div ref={ref} id="em-sheet" role="dialog" aria-modal="true" aria-label="Menu" className={s.sheet}>
      <ul className={s.sheetList}>
        <li>
          <Link href={home} className={s.sheetItem} onClick={onClose} aria-current={isCurrent(here, home) ? "page" : undefined}>
            Home
            <span className={s.mono}>01</span>
          </Link>
        </li>
        <li>
          <div className={s.sheetItem} id="em-sheet-products">
            Products
            <span className={s.mono}>02</span>
          </div>
          <ul className={pm.sheetApps} aria-labelledby="em-sheet-products">
            {REEL_TOOLS.map((t) => (
              <li key={t.key}>
                <Link href={t.href} className={pm.sheetApp} onClick={onClose} aria-current={isCurrent(here, t.href) ? "page" : undefined}>
                  <ProductTile tool={t} />
                  <span className={pm.sheetName}>
                    {t.name}
                    <Status tool={t} className={pm.sheetStatus} />
                  </span>
                  <span className={pm.sheetLine}>{t.line}</span>
                </Link>
                <Platforms tool={t} here={here} className={pm.sheetPlats} onClick={onClose} />
              </li>
            ))}
          </ul>
        </li>
        {REEL_NAV.map((it, i) => (
          <li key={it.name}>
            <Link href={it.href} className={s.sheetItem} onClick={onClose} aria-current={(it.within ? isWithin(here, it.href) : isCurrent(here, it.href)) ? "page" : undefined}>
              {it.name}
              <span className={s.mono}>0{i + 3}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className={s.sheetFoot}>
        <Link href={reelHref.agent} className={s.pill} onClick={onClose}>
          See Growmerce Agent
        </Link>
        <div className={s.meta}>
          <b>Growmerce</b>AI for online stores
        </div>
      </div>
    </div>
  );
}
