"use client";
import dynamic from "next/dynamic";
import { Suspense, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { LabTierContext } from "@/components/proto/r2/lantern/LabTierContext";
import GrowmerceMark from "@/components/proto/GrowmerceMark";
import { search } from "@/components/proto/search-engine";
import type { Tool } from "@/components/proto/r2/lantern/types";
import styles from "./page.module.css";
const LanternScene=dynamic(()=>import("@/components/proto/r2/lantern/LanternScene"),{ssr:false});
const LanternLens=dynamic(()=>import("@/components/proto/r2/lantern/LanternLens"),{ssr:false});
export default function LanternLab(){
  return <Suspense><MaterialLab/></Suspense>;
}
function MaterialLab(){
  const requestedTier=useSearchParams().get("tier");
  const tier=requestedTier==="full"||requestedTier==="light"?requestedTier:null;
  const progress=useRef(0);
  const [scene,setScene]=useState<"bag"|"lens">("bag"),[query,setQuery]=useState("linen shirt but not white"),[word,setWord]=useState(3);
  const words=query.trim().split(/\s+/);
  const currentWord=words[Math.min(word,words.length-1)]?.toLowerCase();
  const reading=search(query).readings.find(item=>currentWord&&item.phrase.toLowerCase().includes(currentWord))?.label;
  const [value,setValue]=useState(0),[selected,setSelected]=useState<Tool|null>(null),[reduced,setReduced]=useState(false),[mounted,setMounted]=useState(true);
  return <LabTierContext.Provider value={tier}><main className={styles.page}>
    <section className={styles.hero}>
      <nav className={styles.nav}><b><GrowmerceMark/> Growmerce</b><span>Lantern · material study{tier ? ` · ${tier} tier` : ""}</span><a href="/proto/r2-lab/ember">Ember →</a></nav>
      <header className={styles.copy}><small>Growmerce · an ecommerce AI studio</small><h1>Plug AI into your store.</h1><p>Growmerce builds AI tools that install into Shopify in minutes.<br/> Growsearch is live; more are on the bench.</p><a href="#controls">Explore the scene ↓</a></header>
      <div className={styles.stage}>{mounted&&(scene==="bag"?<LanternScene scrollProgress={progress} onSelect={setSelected} reducedMotion={reduced}/>:<LanternLens query={query} activeWord={word} reading={reading} reducedMotion={reduced}/>)}</div>
      <aside className={`${styles.note} ${styles.left}`}><small>01 / THE STORE</small><strong>Light from within.</strong><span>Move your pointer.<br/>Choose an orbiting tool.</span></aside>
      <aside className={`${styles.note} ${styles.right}`}><small>02 / THE LINEUP</small><strong>Tools that plug in.</strong><span>Scrub to dock the tools.<br/>Reverse to release them.</span></aside>
    </section>
    <section className={styles.controls} id="controls">
      <label>Docking progress <output>{value}%</output><input aria-label="Docking progress" type="range" min="0" max="100" value={value} onChange={e=>{const v=+e.target.value;setValue(v);progress.current=v/100;}}/></label>
      <button onClick={()=>setReduced(v=>!v)} aria-pressed={reduced}>Reduced motion</button>
      <button onClick={()=>setMounted(v=>!v)}>{mounted?"Unmount":"Mount"} scene</button>
      <button onClick={()=>setScene(v=>v==="bag"?"lens":"bag")}>{scene==="bag"?"Lens scene":"Bag scene"}</button>
      {scene==="lens"&&<><label>Mirrored query<input aria-label="Mirrored query" value={query} onChange={e=>setQuery(e.target.value)}/></label><label>Reading word<input aria-label="Reading word" type="number" min="0" max="15" value={word} onChange={e=>setWord(+e.target.value)}/></label></>}
      <p role="status">{selected ? `Selected: ${selected}`:"Choose a tool in the scene or use its keyboard button."}</p>
    </section>
    <div className={styles.space}>Scroll past this panel to verify the scene pauses off screen.</div>
  </main></LabTierContext.Provider>;
}
