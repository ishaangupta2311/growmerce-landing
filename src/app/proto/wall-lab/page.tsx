"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { search } from "@/components/proto/search-engine";
import type { WallEvent, WallProps } from "@/components/proto/instrument/wall/types";
import styles from "./page.module.css";

const ProductWall = dynamic(() => import("@/components/proto/instrument/wall/ProductWall"), { ssr: false });
const SHIRTS = ["linen-shirt-sage", "linen-shirt-sky", "linen-shirt-sand", "linen-shirt-black"];
const DRINKS = ["seltzer-ginger-lime", "seltzer-hibiscus", "adaptogen-tonic"];

export default function WallLab() {
  const [event, setEvent] = useState<WallEvent>({ seq: 0, kind: "idle" });
  const [variant, setVariant] = useState<WallProps["variant"]>("hero");
  const [reduced, setReduced] = useState(false);
  const [cart, setCart] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("Type a search or play a sequence.");
  const progress = useRef(0);
  const seq = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  function runQuery(value: string) {
    if (!value.trim()) { setEvent({ seq: ++seq.current, kind: "idle" }); setMessage("All products on their shelves."); return; }
    const result = search(value);
    const front = result.products.slice(0, 6).map((p) => p.id);
    setEvent(result.recovery ? { seq: ++seq.current, kind: "recover", asked: result.recovery.asked, front } : { seq: ++seq.current, kind: "results", front });
    setMessage(result.message);
  }

  function canned(kind: "results" | "recover" | "filter" | "idle") {
    if (timer.current) clearTimeout(timer.current);
    if (kind === "results") { setQuery("linen shirt but not white"); setEvent({ seq: ++seq.current, kind, front: SHIRTS }); setMessage("Four linen shirts. None in white."); }
    if (kind === "recover") { setQuery("kava"); setEvent({ seq: ++seq.current, kind, asked: "kava", front: DRINKS }); setMessage("No kava. The nearest shelf: botanical drinks."); }
    if (kind === "filter") {
      setQuery("only under $33");
      setEvent({ seq: ++seq.current, kind, front: ["linen-shirt-sand"], dropped: event.kind === "idle" ? SHIRTS.filter((id) => id !== "linen-shirt-sand") : event.front.filter((id) => id !== "linen-shirt-sand") });
      setMessage("One shirt under $33. The sand linen shirt is $32.");
    }
    if (kind === "idle") { setQuery(""); setEvent({ seq: ++seq.current, kind }); setMessage("All products on their shelves."); }
  }

  return <main className={styles.lab}>
    <div className={styles.scene}>
      <ProductWall variant={variant} event={event} scrollProgress={progress} inCart={cart} reducedMotion={reduced}
        onAdd={(id) => setCart((current) => current.includes(id) ? current : [...current, id])} onReady={() => setReady(true)} />
    </div>
    <header className={styles.toolbar}>
      <div className={styles.title}>GROWSEARCH <span>WALL LAB</span></div>
      <div className={styles.controls}>
        <button onClick={() => canned("results")}>Results · linen</button>
        <button onClick={() => canned("recover")}>Recover · kava</button>
        <button onClick={() => canned("filter")}>Filter · under $33</button>
        <button onClick={() => canned("idle")}>Idle / reset</button>
        <label>Scene <select aria-label="Scene variant" value={variant} onChange={(e) => setVariant(e.target.value as WallProps["variant"])}><option value="hero">Hero</option><option value="bays">Two bays</option></select></label>
        <label><input type="checkbox" checked={reduced} onChange={(e) => setReduced(e.target.checked)} /> Reduced motion</label>
        <label>Scroll <input aria-label="Scroll progress" type="range" min="0" max="1" step="0.01" defaultValue="0" onChange={(e) => { progress.current = Number(e.target.value); }} /></label>
      </div>
    </header>
    <div className={styles.searchArea}>
      <form onSubmit={(e) => { e.preventDefault(); if (timer.current) clearTimeout(timer.current); runQuery(query); }}>
        <input aria-label="Search the product wall" placeholder="Try linen shirt but not white" value={query} onChange={(e) => {
          const value = e.target.value; setQuery(value);
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => runQuery(value), 250);
        }} />
        <button type="submit">Search →</button>
      </form>
      <p aria-live="polite">{message}</p>
    </div>
    <footer className={styles.status}><span data-ready={ready}>{ready ? "Scene ready" : "Loading card stock…"}</span><span>{event.kind} · seq {event.seq}</span><span>Cart · {cart.length}</span></footer>
  </main>;
}
