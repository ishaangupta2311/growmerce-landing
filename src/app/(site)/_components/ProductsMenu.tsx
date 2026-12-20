"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { ChevronIcon } from "./icons";
import { REEL_TOOLS, isCurrent, isWithin } from "./reel";
import s from "./ember.module.css";
import pm from "./products.module.css";

type Tool = (typeof REEL_TOOLS)[number];

/** An app's 3D mark on its glass tile: the same art as the home's tool scenes. */
export function ProductTile({ tool }: { tool: Tool }) {
  return (
    <span className={pm.tile} data-tile={tool.tile} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={tool.art} alt="" width={384} height={384} data-cut={tool.cut} loading="lazy" />
    </span>
  );
}

/** An app's art on a small tile of its own colour, at the top of its card in the panel. */
function Stage({ tool }: { tool: Tool }) {
  return (
    <span className={pm.stage} data-ground={tool.stage} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={tool.art} alt="" width={384} height={384} data-cut={tool.cut} loading="lazy" />
    </span>
  );
}

/** What to know first about an app that isn't open to everyone yet. */
export function Status({ tool, className }: { tool: Tool; className: string }) {
  return tool.status ? <span className={className}>{tool.status}</span> : null;
}

/** The platforms an app comes in, each its own link. Nothing for an app that comes in one. */
export function Platforms({ tool, here, className, onClick }: { tool: Tool; here: string; className: string; onClick: () => void }) {
  if (!tool.platforms.length) return null;
  return (
    <ul className={className} aria-label={`${tool.name}, by platform`}>
      {tool.platforms.map((p) => (
        <li key={p.name}>
          <Link href={p.href} aria-label={`${tool.name} for ${p.name}`} aria-current={isCurrent(here, p.href) ? "page" : undefined} onClick={onClick}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.logo} alt="" width={p.w} height={p.h} data-mark={p.name} />
            {p.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * "Products" in the reel's header: a button that opens a panel with every
 * app side by side. It opens on click, and on hover once the pointer has
 * rested on it; it closes on Escape (focus goes back to the button), a
 * press outside, focus leaving, or a change of page. The panel is a plain
 * list of links, so Tab walks it; the arrow keys move between the apps.
 */
export default function ProductsMenu({ here: pathname }: { here: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const hoverOpenedAt = useRef(0);
  const focusFirst = useRef(false);
  const onTool = REEL_TOOLS.some((t) => isWithin(pathname, t.href));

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
    const at = items.indexOf(document.activeElement as HTMLElement);
    const to = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : (at + (step ?? 0) + items.length) % items.length;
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
        const from = window.location.pathname;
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
            <li key={t.key} className={pm.cell}>
              <Link href={t.href} className={pm.app} aria-current={isCurrent(pathname, t.href) ? "page" : undefined} onClick={() => setOpen(false)}>
                <Stage tool={t} />
                <span className={pm.name}>{t.name}</span>
                <span className={pm.line}>{t.line}</span>
                <Status tool={t} className={pm.status} />
              </Link>
              <Platforms tool={t} here={pathname} className={pm.plats} onClick={() => setOpen(false)} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
