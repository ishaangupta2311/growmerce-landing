"use client";

import { ISSUE } from "./sample";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor, RoundedBox, useTexture } from "@react-three/drei";
import { CanvasTexture, MathUtils, Shape, SRGBColorSpace, type Group } from "three";
import CanvasLifecycle from "@/components/proto/r2/lantern/CanvasLifecycle";
import type { SceneRuntime } from "@/components/proto/r2/lantern/types";

type Props = SceneRuntime & { progress: { current: number } };
const PLUM = ["#491426", "#782840", "#642135", "#862e43"];
const ORANGE = ["#d2330c", "#fe5a16", "#e43b10", "#ff7024"];
const VANILLA = ["#dda678", "#ffe1ae", "#f6be87", "#fff1cd"];

// Front of an envelope. Each fold is a separate piece with its own bevel,
// so that light can run along the creases as the letter turns.
function fold(points: number[][]) {
  const shape = new Shape();
  const last = points[points.length - 1];
  shape.moveTo((last[0] + points[0][0]) / 2, (last[1] + points[0][1]) / 2);
  points.forEach(([x, y], i) => {
    const before = points[(i + points.length - 1) % points.length];
    const after = points[(i + 1) % points.length];
    shape.lineTo(x + (before[0] - x) * 0.055, y + (before[1] - y) * 0.055);
    shape.quadraticCurveTo(x, y, x + (after[0] - x) * 0.055, y + (after[1] - y) * 0.055);
  });
  shape.closePath();
  return shape;
}

const left = fold([[-2.57, 1.48], [0.19, -0.4], [-2.57, -1.48]]);
const right = fold([[2.57, 1.48], [-0.19, -0.4], [2.57, -1.48]]);
const bottom = fold([[-2.58, -1.49], [0, 0.4], [2.58, -1.49]]);
const lid = fold([[-2.57, 0], [0, 1.82], [2.57, 0]]);
const edge = { depth: 0.028, bevelSize: 0.025, bevelThickness: 0.024, bevelSegments: 3, curveSegments: 5 };

function Fold({ shape, color, z }: { shape: Shape; color: string; z: number }) {
  return (
    <mesh castShadow receiveShadow position={[0, 0, z]}>
      <extrudeGeometry args={[shape, edge]} />
      <meshStandardMaterial color={color} roughness={0.48} />
    </mesh>
  );
}

function Pocket({ colors }: { colors: string[] }) {
  return (
    <>
      <RoundedBox receiveShadow args={[5.18, 2.99, 0.15]} radius={0.07} position={[0, 0, -0.15]}>
        <meshStandardMaterial color={colors[0]} />
      </RoundedBox>
      {[-1, 1].map((sign) => (
        <RoundedBox key={sign} args={[0.13, 2.93, 0.34]} radius={0.058} position={[sign * 2.52, 0, 0]}>
          <meshStandardMaterial color={colors[1]} />
        </RoundedBox>
      ))}
      <Fold shape={left} z={0.17} color={colors[1]} />
      <Fold shape={right} z={0.17} color={colors[2]} />
      <Fold shape={bottom} z={0.235} color={colors[3]} />
    </>
  );
}

function Seal({ sun = false }: { sun?: boolean }) {
  return (
    <group position={[0, sun ? -0.62 : -0.3, sun ? 0.405 : 0.46]} scale={sun ? 1.1 : 1}>
      <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.39, 0.39, 0.14, 48]} />
        <meshStandardMaterial color="#ffa735" metalness={0.26} roughness={0.31} />
      </mesh>
      <mesh position={[0, 0, 0.065]}>
        <torusGeometry args={[0.37, 0.052, 10, 48]} />
        <meshStandardMaterial color="#ffcf70" metalness={0.38} roughness={0.27} />
      </mesh>
      {sun && (
        <>
          <mesh position={[0, 0, 0.074]} scale={[1, 1, 0.25]}>
            <sphereGeometry args={[0.118, 24, 12]} />
            <meshStandardMaterial color="#ffe0a0" metalness={0.36} />
          </mesh>
          {Array.from({ length: 14 }, (_, i) => (
            <group key={i} rotation={[0, 0, Math.PI * i / 7]}>
              <mesh position={[0, 0.216, 0.081]}>
                <capsuleGeometry args={[0.017, i % 2 ? 0.06 : 0.1, 3, 8]} />
                <meshStandardMaterial color="#ffe0a0" metalness={0.36} />
              </mesh>
            </group>
          ))}
        </>
      )}
    </group>
  );
}

function insert(image: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = 1440;
  canvas.height = 900;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#fff7e6";
  c.fillRect(0, 0, 1440, 900);
  c.textAlign = "center";
  c.fillStyle = "#3c1320";
  c.font = "italic 152px Georgia, serif";
  c.letterSpacing = "-6px";
  c.fillText(ISSUE.name, 720, 191);
  c.drawImage(image, 56, 250, 1328, 542);

  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

const letters = [
  { x: -5.13, y: 1.05, z: -0.4, roll: 0.34, size: 0.5, colors: ORANGE },
  { x: 5.1, y: 1.24, z: -1, roll: -0.27, size: 0.45, colors: VANILLA },
  { x: -6.55, y: -1.69, z: -1.8, roll: -0.36, size: 0.32, colors: VANILLA },
  { x: 6.22, y: -1.41, z: -0.45, roll: 0.32, size: 0.38, colors: ORANGE },
];

function Flight({ active, onReady, onFailure, progress }: Props) {
  const image = useTexture(ISSUE.art);
  const print = useMemo(() => {
    if (!(image.image instanceof HTMLImageElement)) throw new Error("Missing newsletter illustration");
    return insert(image.image);
  }, [image]);
  useEffect(() => () => print.dispose(), [print]);

  const letter = useRef<Group>(null);
  const hinge = useRef<Group>(null);
  const envelope = useRef<Group>(null);
  const copies = useRef<Group>(null);
  const pointer = useRef({ x: 0, y: 0, t: 0, p: 0 });
  useEffect(() => {
    if (!active) return;
    const move = (e: PointerEvent) => {
      pointer.current.x = e.clientX * 2 / innerWidth - 1;
      pointer.current.y = e.clientY * 2 / innerHeight - 1;
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [active]);

  useFrame((_, delta) => {
    if (!active || !letter.current || !hinge.current || !envelope.current || !copies.current) return;
    const dt = Math.min(delta, 0.05);
    const state = pointer.current;
    state.t += dt;
    state.p = MathUtils.damp(state.p, progress.current, 9, dt);
    const tuck = MathUtils.smoothstep(state.p, 0, 0.23);
    const close = MathUtils.smoothstep(state.p, 0.23, 0.45);
    const r = envelope.current.rotation;
    r.y = MathUtils.damp(r.y, -0.18 + state.x * 0.19, 6, dt);
    r.x = MathUtils.damp(r.x, 0.11 + state.y * 0.12, 6, dt);
    letter.current.position.y = 1.9 * (1 - tuck);
    hinge.current.rotation.x = Math.PI * close;
    hinge.current.position.z = -0.1 + close * 0.5;
    copies.current.children.forEach((copy, i) => {
      const { x, y, roll } = letters[i];
      const phase = state.t * 0.82 + i * 2;
      copy.position.x = x * (1 + 0.115 * tuck);
      copy.position.y = y + Math.sin(phase) * 0.11 + 0.4 * close;
      copy.rotation.z = roll + Math.sin(phase) * 0.065;
      copy.rotation.y = MathUtils.damp(copy.rotation.y, Math.sign(x) * 0.44 + state.x * 0.23, 6, dt);
    });
  });
  return (
    <>
      <group ref={envelope} rotation={[0.11, -0.18, -0.075]} position={[0, -0.97, 0]}>
        <Pocket colors={PLUM} />
        <group ref={hinge} position={[0, 1.48, -0.1]}>
          <Fold shape={lid} color={PLUM[1]} z={0} />
        </group>
        <group ref={letter} position={[0, 1.9, 0]}>
          <RoundedBox args={[4.77, 2.98, 0.08]} radius={0.038}>
            <meshStandardMaterial color="#f9d297" />
          </RoundedBox>
          <mesh castShadow position={[0, 0, 0.042]}>
            <planeGeometry args={[4.74, 2.96]} />
            <meshBasicMaterial map={print} />
          </mesh>
        </group>
        <Seal sun />
      </group>
      <group ref={copies}>
        {letters.map(({ x, y, z, roll, size, colors }) => (
          <group key={x} position={[x, y, z]} rotation={[0.24, Math.sign(x) * 0.44, roll]} scale={size}>
            <Pocket colors={colors} />
            <group position={[0, 1.48, 0.4]} rotation={[Math.PI, 0, 0]}>
              <Fold shape={lid} color={colors[3]} z={0} />
            </group>
            <Seal />
          </group>
        ))}
      </group>
      <CanvasLifecycle active={active} onReady={onReady} onFailure={onFailure} />
    </>
  );
}

export default function MailFlight(props: Props) {
  return (
    <Canvas flat shadows="percentage" dpr={props.light ? 1 : [1, 1.5]} frameloop={props.active ? "always" : "demand"}
      camera={{ position: [0, 0, 15], fov: 24, near: 1, far: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}>
      {!props.light && <PerformanceMonitor onDecline={props.onDecline} />}
      <hemisphereLight args={["#fff5ea", "#feb579", 1.3]} />
      <directionalLight position={[-4, 6, 6]} intensity={1.65} color="#fff3dc" castShadow
        shadow-mapSize={[props.light ? 512 : 1024, props.light ? 512 : 1024]}
        shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={7} shadow-camera-bottom={-7}
        shadow-normalBias={0.028} shadow-radius={3} />
      <pointLight position={[2, 2, 4]} intensity={22} color="#fff2e5" />
      <pointLight position={[-2, -3, 2]} intensity={9} color="#ff9f58" />
      <Environment frames={1} resolution={128} environmentIntensity={0.52}>
        <Lightformer intensity={4} position={[-3, 4, 2]} scale={[3, 5, 1]} target={[0, 0, 0]} />
        <Lightformer intensity={3} position={[2, -2, 4]} scale={[2, 6, 1]} target={[0, 0, 0]} />
      </Environment>
      <Flight {...props} />
    </Canvas>
  );
}
