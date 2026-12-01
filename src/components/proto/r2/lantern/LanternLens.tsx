"use client";
import dynamic from "next/dynamic";
import SceneShell from "./SceneShell";
import type { SceneProps } from "./types";
const LensCanvas=dynamic(()=>import("./LensCanvas"),{ssr:false});
export type LanternLensProps=Pick<SceneProps,"reducedMotion"|"className"> & {
  query:string;
  activeWord?:number;
  reading?:string;
  /** Keep the original navy panel, or composite the query over the page. */
  backdrop?:"slab"|"none";
  textColor?:string;
  /** CSS pixels, independent of canvas height and device pixel ratio. */
  fontSize?:number;
  textAlign?:"left"|"center"|"right";
  /** CSS pixels from the selected alignment anchor. */
  textOffsetX?:number;
};
/** Decorative overlay: the actual search input and results stay in the page's DOM. */
export default function LanternLens(props:LanternLensProps){
  return <SceneShell {...props} tone="lantern" variant="lens" controls={false} label="Glass magnifier reading the search query">
    {runtime=><LensCanvas {...props} {...runtime}/>}
  </SceneShell>;
}
