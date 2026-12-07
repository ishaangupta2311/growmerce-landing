"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { ArrowIcon, ChevronIcon } from "./icons";
import { REEL_TOOLS } from "./reel";
import s from "../ember.module.css";
import pm from "./products.module.css";

type Tool = (typeof REEL_TOOLS)[number];

/* Four takes on the panel, to choose between: add ?menu=a|b|c|d to any reel
   address and it is kept for the session. Nothing on screen names the take.
     a  the switcher: a compact list, small tile, name and one line
     b  worlds: a tall card per app, each its own scene
     c  the shelf: a full-width panel, the apps as objects standing on a shelf
     d  names: big type only; the app pointed at steps into a stage beside it */
const TAKES = ["a", "b", "c", "d"] as const;
type Take = (typeof TAKES)[number];
const DEFAULT_TAKE: Take = "b";
const TAKE_KEY = "reel-menu";
const isTake = (v: string | null): v is Take => TAKES.includes(v as Take);
const noop = () => () => {};
function readTake(): Take {
  try {
    const asked = new URLSearchParams(window.location.search).get("menu");
    if (isTake(asked)) return asked;
    const kept = window.sessionStorage.getItem(TAKE_KEY);
    if (isTake(kept)) return kept;
  } catch {
    /* No storage (private window, blocked): the address alone decides. */
  }
  return DEFAULT_TAKE;
}
/** Which take to draw: the address's, else the session's, else the default. */
export function useMenuTake(): Take {
  const pathname = usePathname();
  const take = useSyncExternalStore(noop, readTake, () => DEFAULT_TAKE);
  useEffect(() => {
    try {
      const asked = new URLSearchParams(window.location.search).get("menu");
      if (isTake(asked)) window.sessionStorage.setItem(TAKE_KEY, asked);
    } catch {
      /* As above. */
    }
  }, [pathname]);
  return take;
}

/** An app's 3D mark on its glass tile: the same art as the home's tool scenes. */
export function ProductTile({ tool }: { tool: Tool }) {
  return (
    <span className={pm.tile} data-tile={tool.tile} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={tool.art} alt="" width={384} height={384} data-cut={tool.cut} />
    </span>
  );
}

/** An app's own scene: its sun (daylight or ember) with the object standing on it. */
function World({ tool }: { tool: Tool }) {
  return (
    <span className={pm.world} data-world={tool.tile} aria-hidden>
      <i />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={tool.big} alt="" width={900} height={900} data-cut={tool.cut} loading="lazy" />
    </span>
  );
}

/** The object alone, to stand on the shelf. */
function Thing({ tool }: { tool: Tool }) {
  return (
    <span className={pm.thing} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={tool.big} alt="" width={900} height={900} data-cut={tool.cut} loading="lazy" />
    </span>
  );
}

/** One app's link, drawn the way its take draws it. `sheet` is the phone menu's simpler cut. */
function AppBody({ tool, take, sheet }: { tool: Tool; take: Take; sheet?: boolean }) {
  if (take === "a")
    return (
      <>
        <ProductTile tool={tool} />
        <span className={pm.text}>
          <span className={pm.name}>{tool.name}</span>
          <span className={pm.line}>{tool.line}</span>
        </span>
        {sheet ? null : <ArrowIcon className={pm.go} />}
      </>
    );
  if (take === "b")
    return (
      <>
        <World tool={tool} />
        <span className={pm.name}>{tool.name}</span>
      </>
    );
  if (take === "c")
    return (
      <>
        <Thing tool={tool} />
        <span className={pm.name}>{tool.name}</span>
      </>
    );
  return (
    <>
      <span className={pm.name}>{tool.name}</span>
      {sheet ? <ProductTile tool={tool} /> : <ArrowIcon className={pm.go} />}
    </>
  );
}

/** The phone sheet's Products group, in the same take as the panel. */
export function SheetApps({ labelledBy, onClose }: { labelledBy: string; onClose: () => void }) {
  const pathname = usePathname();
  const take = useMenuTake();
  return (
    <ul className={pm.sheetApps} data-take={take} aria-labelledby={labelledBy}>
      {REEL_TOOLS.map((t) => (
        <li key={t.key}>
          <Link href={t.href} className={pm.app} onClick={onClose} aria-current={pathname === t.href ? "page" : undefined}>
            <AppBody tool={t} take={take} sheet />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * "Products" in the reel's header: a button that opens a panel with every
 * app in it (drawn one of four ways, see TAKES). It opens on click, and on hover once the pointer has
 * rested on it; it closes on Escape (focus goes back to the button), a
 * press outside, focus leaving, or a change of page. The panel is a plain
 * list of links, so Tab walks it; the arrow keys move between the apps.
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
  const take = useMenuTake();
  const at = REEL_TOOLS.findIndex((t) => t.href === pathname);
  const onTool = at >= 0;
  /* Take d: the app being pointed at (or focused) is the one on the stage. */
  const [pointed, setPointed] = useState(-1);
  const staged = pointed >= 0 ? pointed : Math.max(0, at);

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
      data-take={take}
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
        <div className={pm.in}>
          <ul className={pm.apps}>
            {REEL_TOOLS.map((t, i) => (
              <li key={t.key}>
                <Link
                  href={t.href}
                  className={pm.app}
                  data-staged={take === "d" && staged === i ? "" : undefined}
                  aria-current={pathname === t.href ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  onPointerEnter={() => setPointed(i)}
                  onFocus={() => setPointed(i)}
                >
                  <AppBody tool={t} take={take} />
                </Link>
              </li>
            ))}
          </ul>
          {take === "d" ? (
            <div className={pm.stage} aria-hidden>
              {REEL_TOOLS.map((t, i) => (
                <span key={t.key} className={pm.staged} data-on={staged === i ? "" : undefined}>
                  <World tool={t} />
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
