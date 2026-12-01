/* eslint-disable react-hooks/immutability -- Shader uniforms and Three transforms are imperative render-loop state. */
"use client";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { Color, DoubleSide, MathUtils, Vector4 } from "three";
import { silkVertex, silkFragment } from "./shaders";
import type { SilkProps } from "./types";

type Props = SilkProps & { active: boolean; tier: "full" | "light"; onReady: () => void; onDecline: () => void; onFailure: () => void };
const clamp = (n: number) => Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0;
function Fabric(props: Props) {
  const { gl, camera, size } = useThree();
  const { active, onFailure } = props;
  const uniforms = useMemo(() => ({
    uTime: { value: 0 }, uProgress: { value: 0 }, uAmplitude: { value: 1 }, uFlush: { value: 0 },
    uPokes: { value: Array.from({ length: 8 }, () => new Vector4(.5, .5, -100, 0)) },
    uPeach: { value: new Color("#FFB088") }, uRose: { value: new Color("#FF6F91") },
    uViolet: { value: new Color("#8A6CFF") }, uSun: { value: new Color("#FFD37A") },
  }), []);
  const motion = useRef({ next: 0, pulse: props.pulse, flush: props.flush, flushAt: -100, ready: false, frames: 0, pointerAt: -10, pointerX: .5, pointerY: .5, pointerPending: false });
  useEffect(() => {
    const canvas = gl.domElement;
    const pointer = (event: PointerEvent) => {
      if (!active || event.pointerType === "touch") return;
      const r = canvas.getBoundingClientRect();
      const x = (event.clientX - r.left) / r.width, y = 1 - (event.clientY - r.top) / r.height;
      if (x < 0 || x > 1 || y < 0 || y > 1) return;
      const m = motion.current;
      if (Math.abs(x - m.pointerX) + Math.abs(y - m.pointerY) < .015) return;
      m.pointerX = x; m.pointerY = y; m.pointerPending = true;
    };
    const loss = (event: Event) => { event.preventDefault(); onFailure(); };
    window.addEventListener("pointermove", pointer, { passive: true });
    canvas.addEventListener("webglcontextlost", loss);
    return () => { window.removeEventListener("pointermove", pointer); canvas.removeEventListener("webglcontextlost", loss); };
  }, [gl, active, onFailure]);
  useFrame((_, delta) => {
    if (!props.active) return;
    const dt = Math.min(delta, .05); uniforms.uTime.value += dt;
    const time = uniforms.uTime.value; const m = motion.current; m.frames++;
    const poke = (x: number, y: number, amplitude: number) => { uniforms.uPokes.value[m.next].set(clamp(x), clamp(y), time, amplitude); m.next = (m.next + 1) % 8; };
    if (props.pulse !== m.pulse) { poke(props.origin?.[0] ?? .5, props.origin?.[1] ?? .55, .06); m.pulse = props.pulse; }
    if (props.flush !== m.flush) { m.flushAt = time; m.flush = props.flush; poke(props.origin?.[0] ?? .5, props.origin?.[1] ?? .55, .12); }
    if (m.pointerPending && time - m.pointerAt > .09) { poke(m.pointerX, m.pointerY, .12); m.pointerAt = time; m.pointerPending = false; }
    const age = time - m.flushAt;
    uniforms.uFlush.value = age < .6 ? 1 - Math.pow(1 - age / .6, 3) : Math.exp(-(age - .6) / .85);
    uniforms.uProgress.value = MathUtils.damp(uniforms.uProgress.value, clamp(props.scrollProgress?.current ?? 0), 6, dt);
    uniforms.uAmplitude.value = Number.isFinite(props.amplitude) ? Math.max(0, Math.min(2, props.amplitude!)) : 1;
    camera.lookAt(0, 0, 0); camera.zoom = Math.min(1, size.width / size.height / 2.45); camera.updateProjectionMatrix();
    const host = gl.domElement.closest<HTMLElement>("[data-daylight-silk]");
    if (host) { host.dataset.frames = String(m.frames); host.dataset.pulse = String(m.pulse ?? 0); host.dataset.flush = uniforms.uFlush.value.toFixed(3); if (m.frames % 30 === 0) { host.dataset.triangles = String(gl.info.render.triangles); host.dataset.drawCalls = String(gl.info.render.calls); } }
    if (!m.ready && m.frames > 2) { m.ready = true; requestAnimationFrame(props.onReady); }
  });
  return <mesh rotation={[-.21, 0, -.025]}>
    <planeGeometry args={[7.2, 3.2, props.tier === "full" ? 220 : 120, props.tier === "full" ? 100 : 54]} />
    <shaderMaterial uniforms={uniforms} vertexShader={silkVertex} fragmentShader={silkFragment} transparent depthWrite={false} side={DoubleSide} />
  </mesh>;
}
export default function SilkScene(props: Props) {
  return <Canvas dpr={props.tier === "full" ? [1, 1.5] : 1} frameloop={props.active ? "always" : "demand"} camera={{ position: [0, .1, 7.5], fov: 24, near: .1, far: 30 }} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }} onCreated={({ gl }) => gl.setClearColor("#ffffff", 0)}>
    <PerformanceMonitor onDecline={props.onDecline} bounds={() => [42, 58]}><Fabric {...props} /></PerformanceMonitor>
  </Canvas>;
}
