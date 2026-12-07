import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { PRODUCTS, productImage } from "../../catalog";
import { availableImages } from "./atlas";
import { frontIds, PRODUCT_INDEX } from "./motion";
import { ProductLabel } from "./Scene";
import type { WallProps } from "./types";
import styles from "./wall.module.css";

/** Low-power/WebGL fallback: same event contract and real cart buttons. */
export default function FlatWall({ event, reducedMotion, inCart, onAdd, onReady, active }: WallProps & { active: boolean }) {
  const [available, setAvailable] = useState<Set<string>>(new Set());
  const notified = useRef(false);
  const readyCallback = useRef(onReady);
  const grid = useRef<HTMLDivElement>(null);
  const previousRects = useRef(new Map<string, DOMRect>());
  const animations = useRef<Animation[]>([]);
  const front = frontIds(event);
  const idle = event.kind === "idle";
  const dropped = event.kind === "filter" ? [...new Set(event.dropped)].filter((id) => PRODUCT_INDEX.has(id) && !front.includes(id)) : [];
  const ids = idle ? PRODUCTS.slice(0, 6).map((p) => p.id) : [...front, ...dropped];
  useEffect(() => { readyCallback.current = onReady; }, [onReady]);
  useEffect(() => {
    const abort = new AbortController();
    let frame = 0;
    void availableImages().then(async (found) => {
      if (abort.signal.aborted) return;
      // Preload once; an omitted image never gets an <img> request.
      const decoded = await Promise.all([...found].map((id) => new Promise<string | null>((resolve) => {
        const image = new Image();
        const timeout = setTimeout(() => resolve(null), 8000);
        image.onload = () => { clearTimeout(timeout); resolve(id); };
        image.onerror = () => { clearTimeout(timeout); resolve(null); };
        image.src = productImage(id);
      })));
      if (abort.signal.aborted) return;
      setAvailable(new Set(decoded.filter((id): id is string => id !== null)));
      frame = requestAnimationFrame(() => {
        if (!notified.current) { notified.current = true; readyCallback.current?.(); }
      });
    });
    return () => { abort.abort(); cancelAnimationFrame(frame); };
  }, []);

  useLayoutEffect(() => {
    const root = grid.current;
    if (!root) return;
    animations.current.forEach((animation) => animation.cancel());
    animations.current = [];
    root.dataset.sequence = String(event.seq);
    const bounds = root.getBoundingClientRect();
    const nodes = [...root.querySelectorAll<HTMLElement>("[data-flat-card]")];
    const fresh = new Map<string, DOMRect>();
    const nextFront = frontIds(event);
    const rejected = event.kind === "filter" ? event.dropped.filter((id) => !nextFront.includes(id)) : [];
    for (const node of nodes) {
      const id = node.dataset.flatCard!;
      node.style.cssText = "";
      node.inert = false;
      if (rejected.includes(id)) {
        const previous = previousRects.current.get(id);
        node.inert = true;
        if (!previous || reducedMotion) { node.style.display = "none"; continue; }
        Object.assign(node.style, { position: "absolute", left: `${previous.x - bounds.x}px`, top: `${previous.y - bounds.y}px`, width: `${previous.width}px` });
        animations.current.push(node.animate([
          { transform: "translateY(0) rotate(0deg)", opacity: 1 },
          { opacity: 0, offset: 0.58 },
          { transform: "translateY(240px) rotate(23deg)", opacity: 0 },
        ], { duration: 520, easing: "cubic-bezier(.55,0,1,.45)", fill: "forwards" }));
      }
    }
    for (const [index, node] of nodes.entries()) {
      const id = node.dataset.flatCard!;
      if (rejected.includes(id)) continue;
      const rect = node.getBoundingClientRect();
      fresh.set(id, rect);
      if (reducedMotion) continue;
      const previous = previousRects.current.get(id);
      const recovery = event.kind === "recover";
      const from = previous && !recovery ? `translate(${previous.x - rect.x}px, ${previous.y - rect.y}px)` : `translate(${recovery ? 36 : 0}px, 18px)`;
      node.inert = true;
      const arrival = node.animate([
        { transform: from, opacity: recovery ? 0 : 0.4 },
        { transform: "translate(0, 0)", opacity: 1 },
      ], { duration: 650, delay: (recovery ? 1100 : 0) + index * 35, easing: "cubic-bezier(.22,1,.36,1)", fill: "both" });
      animations.current.push(arrival);
      void arrival.finished.then(() => {
        if (root.dataset.sequence === String(event.seq)) node.inert = false;
      }, () => { /* A newer event cancelled this arrival. */ });
    }
    previousRects.current = fresh;
    return () => animations.current.forEach((animation) => animation.cancel());
  }, [event, reducedMotion]);

  useEffect(() => {
    animations.current.forEach((animation) => { if (active) animation.play(); else animation.pause(); });
  }, [active, event]);

  return <div className={styles.flat}>
    <div className={styles.flatGrid} ref={grid}>
      {ids.map((id) => <div key={id} data-flat-card={id} className={styles.flatCard}>
        <div className={styles.flatPhoto}>
          {/* These local cut-outs have already been checked and decoded; no image service is needed. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {available.has(id) && <img src={productImage(id)} alt="" draggable={false} onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />}
        </div>
        <div className={styles.flatLabel}>{idle ? <>
          <div className={styles.name}>{PRODUCTS[PRODUCT_INDEX.get(id)!].name}</div>
          <span className={styles.price}>${PRODUCTS[PRODUCT_INDEX.get(id)!].price.toFixed(2)}</span>
        </> : <ProductLabel id={id} inCart={inCart} onAdd={onAdd} />}</div>
      </div>)}
    </div>
  </div>;
}
