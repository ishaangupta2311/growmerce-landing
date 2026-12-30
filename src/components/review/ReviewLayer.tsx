"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { PAGES, type Change } from "./changes";
import s from "./review.module.css";

/**
 * The review layer, on the preview only: the page looks as it
 * will, until the pointer rests on a text that changed (or a tap): then a
 * dashed outline round it and a card with its before and after. A bar steps
 * through them all, and its list can outline every one at once. It reads the page and never
 * edits it: a text is found by its words (changes.ts), and what is found
 * gets a `data-rev` attribute, nothing else.
 */

const clean = (t: string) =>
  t
    .replace(/\u2060/g, "")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, "")
    .toLowerCase();
const kindOf = (c: Change) => (c.now === undefined ? "gone" : c.was === undefined ? "new" : "changed");
const LABEL = { new: "New", changed: "Changed", gone: "Taken off" } as const;

/** On screen: rendered, and nothing round it is hidden or faded out. */
const shown = (el: Element) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && el.getBoundingClientRect().width > 4;

/** Puts an element back as the page had it. */
const unmark = (el: Element) => {
  el.removeAttribute("data-rev");
  el.removeAttribute("data-rev-on");
  el.removeAttribute("data-rev-alt");
  if (el instanceof HTMLElement) el.style.removeProperty("--rev-size");
};

/** Draws another wording over a heading, at the size the heading has now. */
const reword = (el: HTMLElement, text: string) => {
  el.removeAttribute("data-rev-alt");
  el.style.setProperty("--rev-size", getComputedStyle(el).fontSize);
  el.setAttribute("data-rev-alt", text);
};

/** Every place on the page each change stands, deepest element first. */
function locate(changes: Change[]): Map<Element, number> {
  const found = new Map<Element, number>();
  const main = document.querySelector("main");
  if (!main) return found;
  const exact = new Map<string, number>();
  const starts: [string, number][] = [];
  let longest = 0;
  changes.forEach((c, i) => {
    if (c.now === undefined || c.meta) return;
    if (c.sel) {
      const el = main.querySelector(c.sel);
      if (el) found.set(el, i);
      return;
    }
    const open = c.now.endsWith("…");
    const key = clean(open ? c.now.slice(0, -1) : c.now);
    if (open) starts.push([key, i]);
    else exact.set(key, i);
    longest = Math.max(longest, open ? 700 : key.length + 2);
  });
  const seen = new Set<Element>();
  const walk = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    /* Not the scene rail, nor the tab a sheet shows under the one before: they only repeat a heading. */
    if (!n.nodeValue?.trim() || n.parentElement?.closest("nav:not([aria-label='Reels']), p[class*='sheetTab']")) continue;
    for (let el = n.parentElement; el && el !== main && !seen.has(el); el = el.parentElement) {
      seen.add(el);
      const text = clean(el.textContent ?? "");
      if (text.length > longest) break;
      /* A step's number may sit in the same text ("1Too many results", "02 / 05 · Know what…"). */
      const hit = exact.get(text) ?? exact.get(text.replace(/^\d+(\/\d+·)?/, "")) ?? starts.find(([k]) => text.startsWith(k))?.[1];
      if (hit === undefined) continue;
      /* A text split into words or lines: the whole of it is the mark, not a part that happens to match. */
      if (![...found.keys()].some((f) => found.get(f) === hit && el.contains(f))) found.set(el, hit);
    }
  }
  return found;
}

/** One page's review at a time: its card, count and tried headings start over on the next page. */
export default function ReviewLayer() {
  const path = usePathname();
  return <Layer key={path} path={path} />;
}

function Layer({ path }: { path: string }) {
  const page = useMemo(() => PAGES.find((p) => p.path === path), [path]);
  const [on, setOn] = useState(true);
  const [list, setList] = useState(false);
  /** Every change outlined, not only the one whose card is open. */
  const [all, setAll] = useState(false);
  const [card, setCard] = useState<{ i: number; box: DOMRect } | null>(null);
  const [at, setAt] = useState(-1);
  const [tried, setTried] = useState<Record<number, string>>({});
  const marks = useRef(new Map<Element, number>());
  const layer = useRef<HTMLDivElement>(null);
  const leave = useRef(0);
  const rest = useRef<{ i: number; timer: number } | null>(null);
  const hop = useRef(0);

  /** Which card is open, for the tap handler. */
  const open = useRef<number | null>(null);
  useEffect(() => {
    open.current = card?.i ?? null;
    for (const [el, i] of marks.current) el.toggleAttribute("data-rev-on", i === card?.i);
  }, [card]);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-rev-all", all);
    return () => document.documentElement.removeAttribute("data-rev-all");
  }, [all]);

  /* What is on the page, looked up again whenever the page has changed. */
  const scan = useCallback(() => {
    if (!page) return;
    const next = locate(page.changes);
    for (const el of marks.current.keys()) if (!next.has(el)) unmark(el);
    for (const [el, i] of next) {
      const kind = kindOf(page.changes[i]);
      if (el.getAttribute("data-rev") !== kind) el.setAttribute("data-rev", kind);
    }
    marks.current = next;
  }, [page]);

  useEffect(() => {
    const resize = () => {
      for (const el of marks.current.keys()) {
        const text = el.getAttribute("data-rev-alt");
        if (text && el instanceof HTMLElement) reword(el, text);
      }
    };
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  useEffect(() => {
    if (!page || !on) return;
    const main = document.querySelector("main");
    if (!main) return;
    let timer = window.setTimeout(scan, 300);
    let waiting = true;
    const run = () => {
      waiting = false;
      scan();
    };
    window.clearTimeout(timer);
    timer = window.setTimeout(run, 300);
    const mo = new MutationObserver(() => {
      if (waiting) return;
      waiting = true;
      timer = window.setTimeout(run, 700);
    });
    mo.observe(main, { childList: true, characterData: true, subtree: true });
    return () => {
      mo.disconnect();
      window.clearTimeout(timer);
      for (const el of marks.current.keys()) unmark(el);
      marks.current = new Map();
    };
  }, [page, on, scan]);

  /* The mark under a point: the smallest one there that can be seen, on the same part of the page as what is really on top. */
  const under = useCallback((x: number, y: number) => {
    const top = document.elementFromPoint(x, y);
    if (!top || layer.current?.contains(top)) return null;
    const part = top.closest("section, article, main");
    let best: { el: Element; i: number; box: DOMRect; area: number } | null = null;
    for (const [el, i] of marks.current) {
      const box = el.getBoundingClientRect();
      if (x < box.left - 4 || x > box.right + 4 || y < box.top - 4 || y > box.bottom + 4) continue;
      const area = box.width * box.height;
      if (best && best.area <= area) continue;
      if (!el.contains(top) && !part?.contains(el)) continue;
      if (!shown(el)) continue;
      best = { el, i, box, area };
    }
    return best;
  }, []);

  useEffect(() => {
    if (!page || !on) return;
    let raf = 0;
    const still = () => {
      window.clearTimeout(rest.current?.timer);
      rest.current = null;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || raf) return;
      const { clientX: x, clientY: y, target } = e;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (layer.current?.contains(target as Node)) {
          window.clearTimeout(leave.current);
          leave.current = 0;
          still();
          return;
        }
        const hit = under(x, y);
        if (rest.current && rest.current.i !== hit?.i) still();
        if (hit) {
          window.clearTimeout(leave.current);
          leave.current = 0;
          /* A whole section is a big target: its card stays where it opened. */
          if (open.current === hit.i || rest.current) return;
          /* Only once the pointer rests there: passing over the page opens nothing. */
          const timer = window.setTimeout(() => {
            rest.current = null;
            setCard({ i: hit.i, box: hit.area > 160000 ? new DOMRect(x, y, 1, 1) : hit.box });
          }, 220);
          rest.current = { i: hit.i, timer };
        } else if (!leave.current) {
          leave.current = window.setTimeout(() => {
            leave.current = 0;
            setCard(null);
          }, 260);
        }
      });
    };
    /* A finger: the first tap on a mark opens its card, the next one does what the page does. */
    let touched = false;
    const down = (e: PointerEvent) => (touched = e.pointerType !== "mouse");
    const tap = (e: MouseEvent) => {
      if (!touched || !e.isTrusted || layer.current?.contains(e.target as Node)) return;
      const hit = under(e.clientX, e.clientY);
      if (!hit) return setCard(null);
      if (hit.area > 160000 && (e.target as Element).closest("a, button, summary, input")) return;
      setCard((c) => {
        if (c?.i === hit.i) return null;
        return { i: hit.i, box: hit.area > 160000 ? new DOMRect(e.clientX, e.clientY, 1, 1) : hit.box };
      });
      if (open.current !== hit.i && (e.target as Element).closest("a, button, summary")) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const scroll = () => {
      still();
      if (!hop.current) setCard(null);
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true, capture: true });
    document.addEventListener("click", tap, true);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      still();
      window.clearTimeout(leave.current);
      leave.current = 0;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down, true);
      document.removeEventListener("click", tap, true);
      window.removeEventListener("scroll", scroll);
    };
  }, [page, on, under]);

  /* Brings a change on screen, wherever it is: presses its tab, or scrolls to its step, then opens its card. */
  const go = useCallback(
    (i: number) => {
      if (!page) return;
      const c = page.changes[i];
      setOn(true);
      setAt(i);
      setCard(null);
      if (window.innerWidth < 700) setList(false);
      window.clearTimeout(hop.current);
      const place = (el: Element | null | undefined, block: ScrollLogicalPosition) => el?.scrollIntoView({ behavior: "instant", block });
      const target = () => {
        const all = [...marks.current].filter(([, k]) => k === i).map(([el]) => el);
        return all.find(shown) ?? all[0];
      };
      const reels = c.tap?.startsWith("#sc-reels");
      hop.current = window.setTimeout(() => {
        scan();
        if (c.at) place(document.querySelector(c.at), "start");
        else if (reels) place(document.querySelector("#sc-reels"), "start");
        const tab = c.tap ? document.querySelector<HTMLElement>(c.tap) : null;
        tab?.click();
        const el = target();
        /* A sheet that slides over the last one: its own top first, then the text in it. */
        const sheet = el?.closest('[id^="scene-"], #price');
        if (!c.at && !reels) {
          if (sheet) place(sheet, "start");
          else place(el, c.sel ? "start" : "center");
        }
        let tries = 0;
        const settle = () => {
          scan();
          const now = target();
          const box = now?.getBoundingClientRect();
          if (now && box && !c.at && tries === 0 && (box.top < 70 || box.top > window.innerHeight - 120)) place(now, c.sel ? "start" : "center");
          if (now && box && shown(now) && (tries > 0 || (box.top >= 0 && box.top < window.innerHeight))) {
            const b = now.getBoundingClientRect();
            setCard({ i, box: b.width * b.height > 160000 ? new DOMRect(b.left + 40, Math.max(90, b.top + 40), 1, 1) : b });
            hop.current = window.setTimeout(() => (hop.current = 0), 200);
          } else if (tries++ < 7) hop.current = window.setTimeout(settle, 350);
          else hop.current = 0;
        };
        hop.current = window.setTimeout(settle, 800);
      }, 30);
    },
    [page, scan],
  );

  /* Another wording, drawn over the heading by the stylesheet (review.module.css); the page's own text stays as it is. */
  const attempt = (i: number, text: string) => {
    for (const [el, k] of marks.current) {
      if (k !== i || !(el instanceof HTMLElement)) continue;
      if (text) reword(el, text);
      else el.removeAttribute("data-rev-alt");
    }
    setTried((t) => ({ ...t, [i]: text }));
  };

  if (!page)
    return (
      <div className={s.layer} ref={layer}>
        <nav className={s.bar} aria-label="Content review">
          <span className={s.none}>No content changes on this page</span>
          <Link href="/">Changed pages</Link>
        </nav>
      </div>
    );

  const steps = page.changes.map((c, i) => ({ c, i })).filter(({ c }) => c.now !== undefined && !c.meta);
  const here = steps.findIndex((x) => x.i === at);
  const c = card ? page.changes[card.i] : null;
  return (
    <div className={s.layer} ref={layer}>
      {on && card && c ? <Card key={card.i} c={c} box={card.box} tried={tried[card.i] ?? ""} onTry={(t) => attempt(card.i, t)} onClose={() => setCard(null)} /> : null}

      {list ? (
        <aside className={s.panel} aria-label="Everything that changed on this page">
          <header>
            <h2>What changed</h2>
            <button type="button" onClick={() => setList(false)} aria-label="Close the list">
              ✕
            </button>
          </header>
          <div className={s.pages}>
            {PAGES.map((p) => (
              <Link key={p.path} href={p.path} aria-current={p === page ? "page" : undefined}>
                {p.name} <b>{p.changes.length}</b>
              </Link>
            ))}
          </div>
          <a className={s.livePage} href={page.live} target="_blank" rel="noreferrer">
            Open the live {page.name} page ↗
          </a>
          <button type="button" className={s.all} aria-pressed={all} onClick={() => setAll((v) => !v)}>
            {all ? "Stop outlining every change" : "Outline every change"}
          </button>
          <ol>
            {page.changes.map((x, i) => {
              const kind = kindOf(x);
              const inner = (
                <>
                  <span className={s.kind} data-kind={kind}>
                    {x.meta ? "In Google" : LABEL[kind]}
                  </span>
                  {x.now ? <b>{x.now}</b> : null}
                  {x.was ? <span className={s.was}>{x.now ? "Before: " : ""}{x.was}</span> : null}
                  {x.note ? <span className={s.note}>{x.note}</span> : null}
                </>
              );
              return (
                <li key={i} data-here={i === at ? "" : undefined}>
                  {x.now && !x.meta ? (
                    <button type="button" onClick={() => go(i)}>
                      {inner}
                    </button>
                  ) : (
                    <div>{inner}</div>
                  )}
                </li>
              );
            })}
          </ol>
        </aside>
      ) : null}

      <nav className={s.bar} aria-label="Content review">
        <button type="button" onClick={() => go(steps[(here - 1 + steps.length) % steps.length].i)} aria-label="Previous change" disabled={here < 0}>
          ←
        </button>
        <span className={s.count}>{here < 0 ? `${steps.length} changes` : `${here + 1} of ${steps.length}`}</span>
        <button type="button" onClick={() => go(steps[(here + 1) % steps.length].i)} aria-label="Next change">
          →
        </button>
        <button type="button" className={s.word} onClick={() => setList((v) => !v)} aria-expanded={list}>
          List
        </button>
        <button
          type="button"
          className={s.word}
          onClick={() => {
            setOn((v) => !v);
            setCard(null);
            setTried({});
          }}
          aria-pressed={!on}
        >
          {on ? "Turn off" : "Turn on"}
        </button>
      </nav>
    </div>
  );
}

const W = 380;

/** The before and after of one change, beside it. */
function Card({ c, box, tried, onTry, onClose }: { c: Change; box: DOMRect; tried: string; onTry: (t: string) => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<CSSProperties>({ visibility: "hidden" });
  useEffect(() => {
    const h = ref.current?.offsetHeight ?? 200;
    const w = Math.min(W, window.innerWidth - 24);
    const bottom = window.innerHeight - 84;
    const below = box.bottom + 12;
    const above = box.top - h - 12;
    const top = below + h <= bottom ? below : above >= 76 ? above : Math.max(76, bottom - h);
    const beside = box.right + 14 + w < window.innerWidth - 12 && top !== below && top !== above;
    setStyle({ top, left: beside ? box.right + 14 : Math.max(12, Math.min(box.left, window.innerWidth - w - 12)) });
  }, [box]);
  const kind = kindOf(c);
  return (
    <div ref={ref} className={s.card} style={style} role="status">
      <header>
        <span className={s.kind} data-kind={kind}>
          {LABEL[kind]}
        </span>
        <button type="button" onClick={onClose} aria-label="Close">
          ✕
        </button>
      </header>
      {c.was ? (
        <div className={s.before}>
          <small>Before</small>
          <p>{c.was}</p>
        </div>
      ) : null}
      {c.sel && !c.was && c.note ? null : (
        <div className={s.after}>
          <small>Now</small>
          <p>{tried || c.now}</p>
        </div>
      )}
      {c.note ? <p className={s.note}>{c.note}</p> : null}
      {c.alts ? (
        <div className={s.alts}>
          <small>Try another heading</small>
          {[c.now!, ...c.alts].map((t, i) => (
            <button key={t} type="button" aria-pressed={tried === (i ? t : "")} onClick={() => onTry(i ? t : "")}>
              {t}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
