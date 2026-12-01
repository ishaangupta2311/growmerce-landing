/* eslint-disable @next/next/no-img-element -- Lab uses the local catalogue cutouts at their display size. */
"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { search } from "@/components/proto/search-engine";
import { productImage } from "@/components/proto/catalog";
import GrowmerceMark from "@/components/proto/GrowmerceMark";
import type { FunnelValues } from "@/components/proto/r2/prism/types";
import styles from "./lab.module.css";

const PrismBench = dynamic(() => import("@/components/proto/r2/prism/PrismBench"), { ssr: false });
export default function PrismLab() {
  const scrollProgress = useRef(0);
  const [scrub, setScrub] = useState(0);
  const [analytics, setAnalytics] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [query, setQuery] = useState("sneakers not black");
  const [result, setResult] = useState(() => search("sneakers not black"));
  const [counts, setCounts] = useState<FunnelValues>([0, 0, 0, 0]);
  const [empty, setEmpty] = useState(0);
  const [selected, setSelected] = useState("");
  useEffect(() => {
    const update = () => { scrollProgress.current = Math.max(0, Math.min(1, scrollY / 760)); };
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
  }, []);
  return <main className={styles.page}>
    <section className={styles.panel}>
      <nav className={styles.nav}><span className={styles.brand}><GrowmerceMark /> Growmerce</span><span>Prism / material study</span><a href="/proto/r2-lab/daylight">Daylight ↗</a></nav>
      <div className={styles.copy}><span className={styles.eyebrow}>Growmerce · ecommerce AI studio</span><h1>Instruments for<br />the modern store.</h1><p>Growmerce builds AI tools for Shopify stores. Growsearch is live. Assistant, Analytics and Voice are next.</p></div>
      <div className={styles.bench}><PrismBench mode={analytics ? "analytics" : "hero"} counts={counts} emptySearches={empty} scrollProgress={scrollProgress} reducedMotion={reduced} onSelect={setSelected} /></div>
      <div className={styles.demo}>
        <span className={styles.eyebrow}>Growsearch · live demo</span>
        <form onSubmit={e => { e.preventDefault(); const next = search(query); setResult(next); setAnalytics(true); setCounts(c => [c[0] + 1, c[1] + next.products.length, c[2], c[3]]); if (next.recovery) setEmpty(n => n + 1); }}><input aria-label="Search the demo store" value={query} onChange={e => setQuery(e.target.value)} /><button>Search ↗</button></form>
        <div className={styles.products}>{result.products.slice(0, 2).map(product => <div key={product.id}><img src={productImage(product.id)} alt={product.name} /><span>{product.name}</span><small>${product.price}</small><button onClick={() => { setAnalytics(true); setCounts(c => [c[0], c[1], c[2] + 1, c[3]]); }}>Add</button></div>)}</div>
        <p><b>{result.products.length}</b> matches</p>
      </div>
    </section>
    <section className={styles.controls} aria-label="Scene controls">
      <label>Dock the tools <input aria-label="Dock progress" type="range" min="0" max="1" step=".01" value={scrub} onChange={e => { const value = +e.target.value; setScrub(value); scrollProgress.current = value; }} /></label>
      <label><input type="checkbox" checked={analytics} onChange={e => setAnalytics(e.target.checked)} /> Analytics</label>
      <label><input type="checkbox" checked={reduced} onChange={e => setReduced(e.target.checked)} /> Poster</label>
      <button onClick={() => { setAnalytics(true); setCounts(c => [c[0], c[1], c[2], c[3] + 1]); }}>Demo checkout</button>
      <span role="status">{selected ? `Selected: ${selected}` : analytics ? "From your searches on this page" : "Move the pointer. Hover the glass. Scroll to dock."}</span>
    </section>
    <div className={styles.scrollSpace}>Scroll through to verify that the off-screen scene pauses.</div>
  </main>;
}
