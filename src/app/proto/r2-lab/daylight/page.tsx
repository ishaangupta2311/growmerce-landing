/* eslint-disable @next/next/no-img-element -- This lab displays local demo catalogue cutouts. */
"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import GrowmerceMark from "@/components/proto/GrowmerceMark";
import { search } from "@/components/proto/search-engine";
import { productImage } from "@/components/proto/catalog";
import styles from "./lab.module.css";

const DaylightSilk = dynamic(() => import("@/components/proto/r2/daylight/DaylightSilk"), { ssr: false });
export default function DaylightLab() {
  const [pulse, setPulse] = useState(0);
  const [flush, setFlush] = useState(0);
  const [query, setQuery] = useState("gift for someone who loves coffee");
  const [result, setResult] = useState(() => search("gift for someone who loves coffee"));
  const [poster, setPoster] = useState(false);
  const [phone, setPhone] = useState(true);
  const [scrub, setScrub] = useState(0);
  const scrollProgress = useRef(0);
  useEffect(() => {
    const update = () => { scrollProgress.current = Math.min(1, Math.max(0, scrollY / 900)); };
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
  }, []);
  return <main className={styles.page}>
    <section className={styles.hero}>
      <nav className={styles.nav}><span className={styles.brand}><GrowmerceMark /> Growmerce</span><span>Daylight / silk study</span><a href="/proto/r2-lab/prism">Prism ↗</a></nav>
      <div className={styles.copy}><em>An ecommerce AI studio.</em><h1>Shoppers talk.<br />Your store listens.</h1><p>Growmerce builds AI tools that plug into Shopify. The first,<br />Growsearch, is live today.</p><button onClick={() => setFlush(n => n + 1)}>Feel the response ↗</button></div>
      <div className={styles.silk}><DaylightSilk pulse={pulse} flush={flush} reducedMotion={poster} scrollProgress={scrollProgress} /></div>
      {phone && <>
        <div className={styles.phone}>
          <div className={styles.island} /><div className={styles.status}>9:41 <span>▰</span></div><div className={styles.shop}>NORTHFIELD GENERAL <span>CART · 0</span></div>
          <form onSubmit={e => { e.preventDefault(); setResult(search(query)); setFlush(n => n + 1); }}><span>✦</span><input aria-label="Search the demo store" value={query} onChange={e => { setQuery(e.target.value); setPulse(n => n + 1); }} /><button aria-label="Run search">↗</button></form>
          <p className={styles.reply}><b>Assistant</b> · {result.products.length} things on the shelf.</p>
          <div className={styles.products}>{result.products.slice(0, 4).map(product => <div key={product.id}><img src={productImage(product.id)} alt={product.name} /><span>{product.name}</span><small>${product.price}</small></div>)}</div>
        </div>
        <div className={`${styles.card} ${styles.understood}`}><span>UNDERSTOOD</span><p>Growsearch reads the sentence,<br />not the keywords in it.</p></div>
        <div className={`${styles.card} ${styles.results}`}><span>RESULTS</span><strong>{result.products.length}</strong><div>{result.products.slice(0, 3).map(p => <img key={p.id} src={productImage(p.id)} alt="" />)}</div></div>
      </>}
    </section>
    <section className={styles.controls} aria-label="Scene controls">
      <button onClick={() => setPulse(n => n + 1)}>Keystroke ripple</button><button onClick={() => setFlush(n => n + 1)}>Results flush</button>
      <label>Unfurl <input aria-label="Unfurl progress" type="range" min="0" max="1" step=".01" value={scrub} onChange={e => { setScrub(+e.target.value); scrollProgress.current = +e.target.value; }} /></label>
      <label><input type="checkbox" checked={phone} onChange={e => setPhone(e.target.checked)} /> Phone overlay</label><label><input type="checkbox" checked={poster} onChange={e => setPoster(e.target.checked)} /> Poster</label>
    </section><div className={styles.space}>Scroll through to verify that the off-screen scene pauses.</div>
  </main>;
}
