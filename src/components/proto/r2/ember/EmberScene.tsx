"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import SceneShell from "../lantern/SceneShell";
import type { SceneProps, Tool } from "../lantern/types";
const EmberCanvas=dynamic(()=>import("./EmberCanvas"),{ssr:false});
export type EmberSceneProps=SceneProps & { selectedTool?:Tool; selectionKey?:number };
export type { Tool } from "../lantern/types";
export default function EmberScene(props:EmberSceneProps){
  const [selection,setSelection]=useState<{tool?:Tool;key:number}>({key:0});
  const select=(tool:Tool)=>{setSelection(previous=>({tool,key:previous.key+1}));props.onSelect?.(tool);};
  return <SceneShell {...props} poster={props.poster ?? "/r2/ember/E-hero-poster.webp"} onSelect={select} tone="ember" label="A ceramic Growmerce G wrapped in the tool lineup">
    {runtime=><EmberCanvas {...props} {...runtime} onSelect={select} selectedTool={props.selectedTool??selection.tool} localSelectionKey={selection.key}/>}
  </SceneShell>;
}
