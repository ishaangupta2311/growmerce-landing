"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import type { Tool } from "@/components/proto/r2/lantern/types";
import { ASSETS } from "./assets";
import BagScene from "./BagScene";
import { TOOLS } from "./routes";

/**
 * The one place the home hero's 3D is chosen. `LanternScene` is Astra's
 * refraction scene (src/components/proto/r2/lantern, READY.md): it tiers
 * itself, shows the L-02 poster when it cannot run, and keeps four DOM
 * buttons as the tools' accessible twins. Flip REAL_SCENE off to fall back
 * to the CSS stand-in (orbit + docking) behind the same props.
 */
const REAL_SCENE = true;

const LanternScene = dynamic(() => import("@/components/proto/r2/lantern/LanternScene"), { ssr: false });

export default function HeroScene({ progress }: { progress: { current: number } }) {
  const router = useRouter();
  const onSelect = useCallback(
    (tool: Tool) => {
      const t = TOOLS.find((x) => x.key === tool);
      if (t) router.push(t.href);
    },
    [router],
  );
  if (!REAL_SCENE) return <BagScene progress={progress} />;
  return <LanternScene scrollProgress={progress} onSelect={onSelect} poster={ASSETS.bag ?? undefined} className="absolute inset-0 z-[1]" />;
}
