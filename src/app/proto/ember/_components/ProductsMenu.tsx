"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { ChevronIcon } from "./icons";
import { REEL_TOOLS } from "./reel";
import s from "../ember.module.css";
import pm from "./products.module.css";

type Tool = (typeof REEL_TOOLS)[number];

/** One app: its own scene (its sun, daylight or ember, with the object standing on it), then its name and one line. */
function App({ tool }: { tool: Tool }) {
  return (
    <>
      <span className={pm.world} data-world={tool.world} aria-hidden>
        <i />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={tool.art} alt="" width={900} height={900} data-cut={tool.cut} loading="lazy" />
      </span>
      <span className={pm.name}>{tool.name}</span>
      <span className={pm.line}>{tool.line}</span>
    </>
  );
}

/** The phone sheet's Products group: the same cards, two to a row. */
export function SheetApps({ labelledBy, onClose }: { labelledBy: string; onClose: () => void }) {
  const pathname = usePathname();
  return (
    <ul className={pm.sheetApps} aria-labelledby={labelledBy}>
      {REEL_TOOLS.map((t) => (
        <li key={t.key}>
          <Link href={t.href} className={pm.app} onClick={onClose} aria-current={pathname === t.href ? "page" : undefined}>
            <App tool={t} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * "Products" in the reel's header: a button that opens a glass panel with
 * every app side by side, each a small scene with its name and one line. It
 * opens on click, and on hover once the pointer has rested on it; it closes
 * on Escape (focus goes back to the button), a press outside, the pointer or
 * focus leaving, or a change of page. The panel is a plain list of links, so
 * Tab walks it; the arrow keys move between the apps.
 */
export default function ProductsMenu() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const id = useId();
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const hoverOpenedAt = useRef(0);
  const focusFirst = useRef(false);
  const onTool = REEL_TOOLS.some((t) => t.href === pathname);

  // A change of page closes it.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    if (focusFirst.current) {
      focusFirst.current = false;
      wrap.current?.querySelector<HTMLElement>(`#${CSS.escape(id)} a`)?.focus();
    }
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      if (wrap.current?.contains(document.activeElement)) button.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, id]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  /* Left and right (and Home, End) move between the apps. */
  const onPanelKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (step === undefined && e.key !== "Home" && e.key !== "End") return;
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>("a")];
    const from = items.indexOf(document.activeElement as HTMLElement);
    const to = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : (from + (step ?? 0) + items.length) % items.length;
    e.preventDefault();
    items[to]?.focus();
  };

  return (
    <div
      ref={wrap}
      className={pm.wrap}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        window.clearTimeout(timer.current);
        if (open) return;
        // Hover intent: a pointer passing over the header does not open it.
        // Nor does one that rested here and then left the page (the timer
        // would otherwise open it on the next page).
        const from = pathname;
        timer.current = window.setTimeout(() => {
          if (window.location.pathname !== from) return;
          hoverOpenedAt.current = performance.now();
          setOpen(true);
        }, 110);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        window.clearTimeout(timer.current);
        // Not while the keyboard is in the panel: focus leaving closes it then.
        timer.current = window.setTimeout(() => {
          if (!document.getElementById(id)?.contains(document.activeElement)) setOpen(false);
        }, 180);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        className={`${s.link} ${onTool ? s.linkCur : ""}`}
        aria-expanded={open}
        aria-controls={id}
        onClick={(e) => {
          window.clearTimeout(timer.current);
          // A click that lands just after hover opened it keeps it open.
          if (performance.now() - hoverOpenedAt.current < 600) return setOpen(true);
          // Opened from the keyboard, focus goes to the first app.
          if (!open && e.detail === 0) focusFirst.current = true;
          setOpen((o) => !o);
        }}
        onKeyDown={(e) => {
          if (e.key !== "ArrowDown") return;
          e.preventDefault();
          if (open) wrap.current?.querySelector<HTMLElement>(`#${CSS.escape(id)} a`)?.focus();
          else {
            focusFirst.current = true;
            setOpen(true);
          }
        }}
      >
        Products
        <ChevronIcon className={s.chev} />
      </button>
      <div id={id} className={pm.panel} hidden={!open} onKeyDown={onPanelKey}>
        <ul className={pm.apps}>
          {REEL_TOOLS.map((t) => (
            <li key={t.key}>
              <Link href={t.href} className={pm.app} aria-current={pathname === t.href ? "page" : undefined} onClick={() => setOpen(false)}>
                <App tool={t} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
