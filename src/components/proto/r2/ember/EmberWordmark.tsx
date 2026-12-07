"use client";
import dynamic from "next/dynamic";
import SceneShell from "../lantern/SceneShell";
import type { SceneProps } from "../lantern/types";
import styles from "./scene.module.css";
const WordmarkCanvas=dynamic(()=>import("./WordmarkCanvas"),{ssr:false});
export type EmberWordmarkProps=Pick<SceneProps,"scrollProgress"|"reducedMotion"|"className">;
export default function EmberWordmark(props:EmberWordmarkProps){
  return <SceneShell {...props} className={`${styles.wordmark} ${props.className ?? ""}`} tone="ember" variant="wordmark" controls={false} label="Growsearch in warm refracting glass">
    {runtime=><WordmarkCanvas {...props} {...runtime}/>}
  </SceneShell>;
}
