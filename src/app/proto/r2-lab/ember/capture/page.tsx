"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";

const EmberCanvas = dynamic(() => import("@/components/proto/r2/ember/EmberCanvas"), { ssr: false });
const noop = () => {};

/** Lab-only, deterministic transparent render; the public scene never preserves its buffer. */
export default function EmberCapture() {
  const [status, setStatus] = useState("loading");
  const ready = useCallback(() => setStatus("ready"), []);
  const failed = useCallback(() => setStatus("failed"), []);
  return <main data-ember-capture={status} style={{ position: "fixed", inset: 0 }}>
    <EmberCanvas capture active light={false} selectedTool="growsearch"
      onReady={ready} onFailure={failed} onDecline={noop} />
  </main>;
}
