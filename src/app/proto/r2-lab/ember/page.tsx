"use client";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import GrowmerceMark from "@/components/proto/GrowmerceMark";
import type { Tool } from "@/components/proto/r2/ember/EmberScene";
import styles from "./page.module.css";
const EmberScene=dynamic(()=>import("@/components/proto/r2/ember/EmberScene"),{ssr:false});
const EmberWordmark=dynamic(()=>import("@/components/proto/r2/ember/EmberWordmark"),{ssr:false});
export default function EmberLab(){
  const progress=useRef(0);
  const [scene,setScene]=useState<"sculpture"|"wordmark">("sculpture");
  const [value,setValue]=useState(0),[selected,setSelected]=useState<Tool|undefined>(),[reduced,setReduced]=useState(false),[mounted,setMounted]=useState(true);
  const [selectionKey,setSelectionKey]=useState(0);
  const focus=(tool:Tool)=>{setSelected(tool);setSelectionKey(key=>key+1);};
  return <main className={styles.page}>
    <section className={styles.hero}>
      <nav className={styles.nav}><b><GrowmerceMark/> Growmerce</b><span>Ember · material study</span><a href="/proto/r2-lab/lantern">Lantern →</a></nav>
      <div className={styles.meta}><span>Growmerce<br/>Ecommerce AI studio</span><span>Lineup<br/>Four tools, one shelf</span></div>
      <header className={styles.copy}><h1>The high street<br/>of AI tools.</h1><p>Growmerce builds AI tools that plug into online stores. Growsearch is live; the rest are on the way.</p></header>
      <div className={styles.wordmark}>GROWMERCE</div>
      <div className={styles.stage} style={scene==="wordmark"?{width:"100%"}:undefined}>{mounted&&(scene==="sculpture"?<EmberScene scrollProgress={progress} onSelect={setSelected} selectedTool={selected} selectionKey={selectionKey} reducedMotion={reduced}/>:<EmberWordmark scrollProgress={progress} reducedMotion={reduced}/>)}</div>
      <aside className={styles.note}><small>01 / GROWSEARCH</small><strong>The lineup<br/>wraps the brand.</strong><span>Drag the sculpture.<br/>Hover to stop and read.</span></aside>
      <div className={styles.tools}>{(["growsearch","assistant","analytics","voice"] as const).map((tool,i)=><button key={tool} aria-label={`Focus ${tool}`} aria-pressed={selected===tool} onClick={()=>focus(tool)}>{["⌕","◌","▥","≋"][i]}</button>)}</div>
    </section>
    <section className={styles.controls} id="controls">
      <label>Ribbon transition <output>{value}%</output><input aria-label="Ribbon transition" type="range" min="0" max="100" value={value} onChange={e=>{const v=+e.target.value;setValue(v);progress.current=v/100;}}/></label>
      <button onClick={()=>setReduced(v=>!v)} aria-pressed={reduced}>Reduced motion</button>
      <button onClick={()=>setMounted(v=>!v)}>{mounted?"Unmount":"Mount"} scene</button>
      <button onClick={()=>setScene(v=>v==="sculpture"?"wordmark":"sculpture")}>{scene==="sculpture"?"Wordmark scene":"Sculpture scene"}</button>
      <p role="status">{selected?`Selected: ${selected}`:"Choose a tool on the ribbon or use its keyboard button."}</p>
    </section>
    <div className={styles.space}>Scroll past this panel to verify the scene pauses off screen.</div>
  </main>;
}
