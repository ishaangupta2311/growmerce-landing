"use client";
import dynamic from "next/dynamic";
import SceneShell from "./SceneShell";
import type { SceneProps } from "./types";
const BagCanvas = dynamic(() => import("./BagCanvas"), { ssr: false });
export type { SceneProps, Tool } from "./types";
export default function LanternScene(props: SceneProps) {
  return <SceneShell {...props} poster={props.poster ?? "/r2/lantern/L-02.webp"} tone="lantern" label="A luminous glass store with four tools docking inside it">
    {runtime => <BagCanvas {...props} {...runtime} />}
  </SceneShell>;
}
