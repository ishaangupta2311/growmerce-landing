"use client";
import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";

export default function CanvasLifecycle({ onReady, onFailure, active }: { onReady: () => void; onFailure: () => void; active: boolean }) {
  const { gl } = useThree();
  const ready = useRef(false);
  const frame = useRef(0);
  useFrame(() => {
    if (!ready.current && active) { ready.current = true; frame.current = requestAnimationFrame(onReady); }
  });
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event: Event) => { event.preventDefault(); onFailure(); };
    canvas.addEventListener("webglcontextlost", lost);
    return () => { cancelAnimationFrame(frame.current); ready.current = false; canvas.removeEventListener("webglcontextlost", lost); };
  }, [gl, onFailure]);
  return null;
}
