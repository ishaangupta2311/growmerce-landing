"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor, RoundedBox, useTexture } from "@react-three/drei";
import { DoubleSide, MathUtils, SRGBColorSpace, type CanvasTexture, type Group, type Mesh } from "three";
import CanvasLifecycle from "@/components/proto/r2/lantern/CanvasLifecycle";
import type { SceneRuntime } from "@/components/proto/r2/lantern/types";
import { floorShadow, printTicket, ticketGeometry } from "./ticket";

type Props = SceneRuntime & { progress: { current: number } };

function Case({ feed }: { feed: { current: number } }) {
  const key = useRef<Group>(null);
  useFrame(() => {
    if (key.current) key.current.position.z = -0.115 * Math.sin(Math.PI * feed.current);
  });
  const mark = useTexture("/img/logos/growwork-mark.webp");
  return (
    <group>
      <RoundedBox args={[4.35, 0.32, 2.32]} radius={0.15} position={[0, -2.04, 0]}>
        <meshStandardMaterial color="#50221a" />
      </RoundedBox>
      <RoundedBox args={[4.65, 1.68, 2.65]} radius={0.36} smoothness={8} bevelSegments={7} position={[0, -1.27, 0]}>
        <meshPhysicalMaterial color="#ff5313" roughness={0.4} clearcoat={0.32} clearcoatRoughness={0.32} />
      </RoundedBox>
      {/* Platen, recessed feed and rolled lip. */}
      <RoundedBox args={[4.03, 0.16, 0.65]} radius={0.075} position={[0, -0.47, -0.1]}>
        <meshStandardMaterial color="#ad290b" roughness={0.3} />
      </RoundedBox>
      <RoundedBox args={[3.91, 0.12, 0.52]} radius={0.055} position={[0, -0.42, -0.1]}>
        <meshStandardMaterial color="#2a1011" />
      </RoundedBox>
      <mesh position={[0, -0.36, 0.13]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.065, 0.065, 3.75, 24]} />
        <meshStandardMaterial color="#7b5442" metalness={0.85} roughness={0.29} />
      </mesh>
      <mesh position={[-1.42, -1.26, 1.327]}>
        <planeGeometry args={[1.06, 1.06]} />
        <meshBasicMaterial map={mark} map-colorSpace={SRGBColorSpace} transparent toneMapped={false} />
      </mesh>
      {/* Pilot light and ivory feed key. */}
      <mesh position={[0.68, -1.25, 1.33]}>
        <sphereGeometry args={[0.068, 20, 12]} />
        <meshStandardMaterial color="#ffedbc" emissive="#ffb03d" emissiveIntensity={2} />
      </mesh>
      <group position={[1.38, -1.25, 1.325]}>
        <RoundedBox args={[0.89, 0.65, 0.11]} radius={0.055}>
          <meshStandardMaterial color="#942005" />
        </RoundedBox>
        <group ref={key}>
          <RoundedBox args={[0.8, 0.56, 0.26]} radius={0.12} position={[0, 0, 0.07]}>
            <meshStandardMaterial color="#ffe7c8" roughness={0.34} />
          </RoundedBox>
          {[0, 1].map((i) => (
            <RoundedBox key={i} args={[i ? 0.32 : 0.18, 0.066, 0.025]} radius={0.012} rotation={[0, 0, i ? 0.82 : -0.78]} position={[i ? 0.052 : -0.104, i ? 0.016 : -0.032, 0.2]}>
              <meshStandardMaterial color="#ad370e" />
            </RoundedBox>
          ))}
        </group>
      </group>
      {Array.from({ length: 9 }, (_, i) => (
        <RoundedBox key={i} args={[0.08, 0.56, 0.085]} radius={0.039} smoothness={2} bevelSegments={2} position={[2.293, -1.4, 0.68 - i * 0.17]}>
          <meshStandardMaterial color="#731803" />
        </RoundedBox>
      ))}
    </group>
  );
}

function Machine({ active, progress, onFailure, onReady }: Props) {
  const box = useRef<Group>(null);
  const ticket = useRef<Mesh>(null);
  const gl = useThree((s) => s.gl);
  const paper = useMemo(() => ticketGeometry(), []);
  const shadow = useMemo(() => floorShadow(), []);
  const [ink, setInk] = useState<CanvasTexture>();
  const feed = useRef(0);
  const cursor = useRef({ x: 0, y: 0 });

  useEffect(() => {
    let cancelled = false;
    let texture: CanvasTexture | undefined;
    printTicket(getComputedStyle(gl.domElement).fontFamily).then((map) => {
      if (cancelled) return map.dispose();
      texture = map;
      setInk(map);
    }, onFailure);
    return () => {
      cancelled = true;
      texture?.dispose();
      shadow.dispose();
    };
  }, [gl, onFailure, shadow]);

  useEffect(() => {
    if (!active) return;
    const move = (e: PointerEvent) => {
      cursor.current.x = e.clientX / innerWidth * 2 - 1;
      cursor.current.y = e.clientY / innerHeight * 2 - 1;
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [active]);

  useFrame((_, delta) => {
    if (!active || !box.current || !ticket.current) return;
    const dt = Math.min(delta, 0.05);
    const r = box.current.rotation;
    r.y = MathUtils.damp(r.y, -0.42 + cursor.current.x * 0.2, 6, dt);
    r.x = MathUtils.damp(r.x, 0.31 + cursor.current.y * 0.085, 6, dt);
    feed.current = MathUtils.damp(feed.current, MathUtils.smoothstep(progress.current, 0, 0.44), 9, dt);
    ticket.current.position.y = -1.17 + 0.68 * feed.current;
  });

  return (
    <group ref={box} rotation={[0.31, -0.42, 0]} position={[0, -0.1, 0]}>
      <mesh position={[0, -2.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.68, 5.12]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <Case feed={feed} />
      {ink && (
        <>
          <mesh ref={ticket} geometry={paper} position={[0, -1.17, 0]}>
            <meshBasicMaterial map={ink} side={DoubleSide} vertexColors toneMapped={false} />
          </mesh>
          <CanvasLifecycle active={active} onFailure={onFailure} onReady={onReady} />
        </>
      )}
    </group>
  );
}

export default function Printer(props: Props) {
  return (
    <Canvas flat frameloop={props.active ? "always" : "demand"} dpr={props.light ? 1 : [1, 1.5]}
      camera={{ fov: 31.5, position: [0, 0, 13], near: 1, far: 25 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}>
      {!props.light && <PerformanceMonitor onDecline={props.onDecline} />}
      <hemisphereLight args={["#fff5e9", "#ff9b69", 1.14]} />
      <directionalLight position={[-4, 6, 4]} intensity={1.04} color="#fff9ed" />
      <directionalLight position={[3, 4, -3]} intensity={1.5} color="#ffc391" />
      <pointLight position={[-3, 1.5, 4]} color="#fff1d8" intensity={13} />
      <Environment frames={1} resolution={128} environmentIntensity={0.38}>
        <Lightformer intensity={4} position={[-4, 4, 3]} scale={[3, 6, 1]} target={[0, 0, 0]} />
        <Lightformer intensity={4} position={[1, 4, -3]} scale={[6, 2, 1]} target={[0, 0, 0]} />
        <Lightformer intensity={2} color="#ffe3cc" position={[5, 1, 2]} scale={[1, 5, 1]} target={[0, 0, 0]} />
      </Environment>
      <Machine {...props} />
    </Canvas>
  );
}
