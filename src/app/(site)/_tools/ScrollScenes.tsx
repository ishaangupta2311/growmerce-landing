"use client";

import type { ReactNode } from "react";
import { SceneMode } from "./hooks";

/** The scenes inside play as the visitor scrolls, not on a clock (see useScene). */
export default function ScrollScenes({ children }: { children: ReactNode }) {
  return <SceneMode.Provider value="scroll">{children}</SceneMode.Provider>;
}
