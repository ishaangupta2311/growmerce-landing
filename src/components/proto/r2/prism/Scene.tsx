/* eslint-disable react-hooks/immutability -- Three transforms and uniforms are updated in the render loop. */
"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Html, Lightformer, MeshTransmissionMaterial, PerformanceMonitor, RoundedBox, useCursor } from "@react-three/drei";
import { ACESFilmicToneMapping, Color, DoubleSide, Group, LatheGeometry, MathUtils, Mesh, MeshPhysicalMaterial, ShaderMaterial, Vector2 } from "three";
import { clamp, funnelFills, STAGES, TOOLS, type PrismBenchProps, type PrismTool } from "./types";
import styles from "./prism.module.css";

type Props = PrismBenchProps & { active: boolean; tier: "light" | "full"; onReady: () => void; onDecline: () => void; onFailure: () => void };
const heights = [1.78, 1.42, 1.04, 0.69];
const positions: [number, number, number][] = [[-1.08, 0.12, 0], [-.36, .12, .06], [.36, .12, .06], [1.08, .12, 0]];

function Studio() {
  const backdropUniforms = useMemo(() => ({ uOffscreen: { value: 0 } }), []);
  return <>
    <Environment resolution={128} frames={1} environmentIntensity={1.05}>
      <color attach="background" args={["#211b36"]} />
      <Lightformer form="rect" intensity={8} color="#fff6f0" position={[-3, 4, 3]} scale={[1.1, 6, 1]} onUpdate={o => o.lookAt(0, 0, 0)} />
      <Lightformer form="rect" intensity={3} color="#ffffff" position={[4, 2, 3]} scale={[.65, 6, 1]} onUpdate={o => o.lookAt(0, 0, 0)} />
      <Lightformer form="rect" intensity={2.5} color="#9d8cff" position={[2, 1, -3]} scale={[.8, 5, 1]} onUpdate={o => o.lookAt(0, 0, 0)} />
      <Lightformer form="rect" intensity={3} color="#ffffff" position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[5, 2, 1]} />
      <Lightformer form="circle" intensity={2} color="#ffc89a" position={[-3, 0, -1]} scale={2} onUpdate={o => o.lookAt(0, 0, 0)} />
    </Environment>
    <ambientLight intensity={.45} />
    <directionalLight position={[-3, 5, 4]} intensity={2.2} color="#fff8ef" />
    <pointLight position={[2.5, 1, 2]} intensity={5} color="#ffc89a" />
    {/* Refraction buffers need opaque light; only the visible backdrop fades. */}
    <mesh position={[0, 2, -4]} onBeforeRender={(renderer, _scene, _camera, _geometry, material) => {
      if (material instanceof ShaderMaterial) {
        material.uniforms.uOffscreen.value = renderer.getRenderTarget() ? 1 : 0;
        material.uniformsNeedUpdate = true;
      }
    }}>
      <planeGeometry args={[30, 20]} />
      <shaderMaterial depthWrite={false} uniforms={backdropUniforms}
        vertexShader={`varying vec4 vClip;
          void main() {
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
            vClip = gl_Position;
          }`}
        fragmentShader={`varying vec4 vClip;
          uniform float uOffscreen;
          void main() {
            vec2 p = vClip.xy / vClip.w;
            float a = mix(1. - smoothstep(.45, 1., length(p)), 1., uOffscreen);
            vec3 c = vec3(.87, .84, .95);
            c = mix(c, vec3(.53, .43, .91), exp(-length(p - vec2(.23, .17)) * 3.) * .25);
            c = mix(c, vec3(1., .75, .59), exp(-length(p - vec2(-.12, -.28)) * 4.) * .3);
            gl_FragColor = vec4(c, a);
            #include <colorspace_fragment>
            gl_FragColor.rgb *= a;
          }`} />
    </mesh>
  </>;
}

function Vessel({ index, fill, count, active, progress, empty = false }: { index: number; fill: number; count?: number; active: boolean; progress: { current: number }; empty?: boolean }) {
  const h = empty ? .7 : heights[index];
  const radius = empty ? .105 : .275;
  const root = useRef<Group>(null);
  const liquid = useRef<Mesh>(null);
  const meniscus = useRef<Mesh>(null);
  const bubbles = useRef<Array<Mesh | null>>([]);
  const surfaceTime = useMemo(() => ({ value: 0 }), []);
  const [hover, setHover] = useState(false);
  const motion = useRef({ time: 0, value: 0 });
  const shell = useMemo(() => new LatheGeometry([
    new Vector2(0, 0), new Vector2(radius - .02, 0), new Vector2(radius, .026),
    new Vector2(radius, h - .018), new Vector2(radius - .008, h), new Vector2(radius - .027, h),
    new Vector2(radius - .038, h - .02), new Vector2(radius - .038, .06), new Vector2(0, .06),
  ], 64), [h, radius]);
  useEffect(() => () => shell.dispose(), [shell]);
  useFrame((_, dt) => {
    if (!active) return;
    const m = motion.current; m.time += Math.min(dt, .05);
    surfaceTime.value = m.time;
    const intro = 1 - Math.pow(1 - clamp((m.time - index * .12) / 1.4), 3);
    // A reversible shallow dip at mid-scroll makes the pour react to docking.
    const target = fill * intro * (1 - Math.sin(progress.current * Math.PI) * .12);
    m.value = MathUtils.damp(m.value, target, 5.5, Math.min(dt, .05));
    const liquidHeight = Math.max(.001, m.value * (h - .09));
    if (liquid.current) { liquid.current.scale.y = liquidHeight; liquid.current.position.y = .06 + liquidHeight / 2; liquid.current.visible = m.value > .002; }
    if (meniscus.current) { meniscus.current.position.y = .06 + liquidHeight; meniscus.current.rotation.x = Math.PI / 2 + Math.sin(m.time * 1.7 + index) * .012; meniscus.current.rotation.y = Math.cos(m.time * 1.3 + index) * .01; meniscus.current.visible = m.value > .002; }
    bubbles.current.forEach((bubble, i) => {
      if (!bubble) return;
      const phase = (m.time * .14 + i * .43 + index * .17) % 1;
      bubble.position.set(Math.sin(i * 4 + index) * radius * .48, .07 + phase * liquidHeight * .88, radius * .55);
      bubble.scale.setScalar(Math.sin(phase * Math.PI) * (m.value > .05 ? 1 : 0));
    });
    if (root.current) root.current.scale.y = MathUtils.damp(root.current.scale.y, hover ? 1.06 : 1, 7, dt);
  });
  const color = empty ? "#FFC89A" : "#6B5BFF";
  return <group ref={root} position={empty ? [1.7, .12, .2] : positions[index]}>
    <mesh ref={liquid}>
      <cylinderGeometry args={[radius - .043, radius - .043, 1, 64]} />
      <meshPhysicalMaterial color={color} metalness={.12} roughness={.12} clearcoat={1} clearcoatRoughness={.1} emissive={color} emissiveIntensity={.12} />
    </mesh>
    <mesh ref={meniscus} rotation={[Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0, radius - .041, 64, 8]} />
      <meshPhysicalMaterial color={empty ? "#ffdfbf" : "#b0a1ff"} roughness={.12} metalness={.12} clearcoat={1} side={DoubleSide}
        onBeforeCompile={shader => {
          shader.uniforms.uSurfaceTime = surfaceTime;
          shader.vertexShader = `uniform float uSurfaceTime;\n${shader.vertexShader}`.replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed.z += .004 * sin(position.x * 25. + uSurfaceTime * 1.4) * cos(position.y * 19. + uSurfaceTime);");
        }} />
    </mesh>
    {!empty && [0, 1].map(i => <mesh key={i} ref={node => { bubbles.current[i] = node; }}><sphereGeometry args={[.012 + i * .004, 10, 8]} /><meshPhysicalMaterial color="#d9ceff" roughness={.08} metalness={.25} clearcoat={1} /></mesh>)}
    <mesh geometry={shell} onPointerOver={e => { e.stopPropagation(); setHover(true); }} onPointerOut={() => setHover(false)}>
      <meshPhysicalMaterial color="#ffffff" transmission={.97} thickness={.12} roughness={.025} ior={1.46} clearcoat={1} attenuationColor="#b1a7ff" attenuationDistance={2} envMapIntensity={1.4} />
    </mesh>
    <mesh position={[0, h - .008, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[radius - .014, .014, 8, 64]} />
      <meshPhysicalMaterial color="#fff" transmission={.75} thickness={.045} roughness={.045} metalness={.1} />
    </mesh>
    {/* Graduations are etched marks, not a fabricated scale. */}
    {!empty && [.25, .4, .55, .7, .85].map((v, i) => <mesh key={v} position={[-.105, h * v, radius - .008]} rotation={[0, -.18, 0]}>
      <boxGeometry args={[i % 2 ? .045 : .075, .007, .003]} /><meshBasicMaterial color="#ffffff" transparent opacity={.8} />
    </mesh>)}
    <Html position={empty ? [0, -.32, .16] : [0, h + (count === undefined ? .16 : .25), 0]} center zIndexRange={[4, 2]} style={{ pointerEvents: "none" }}>
      <div aria-hidden="true" className={`${styles.label} ${hover ? styles.tooltip : ""}`}>{empty ? "No exact match" : STAGES[index]}{count !== undefined && <strong className={styles.count}>{count}</strong>}</div>
    </Html>
  </group>;
}

function Icon({ tool }: { tool: PrismTool }) {
  const material = useMemo(() => new MeshPhysicalMaterial({ color: "#6650ed", emissive: "#6b5bff", emissiveIntensity: tool === "growsearch" ? .4 : .12, roughness: .2, metalness: .12 }), [tool]);
  useEffect(() => () => material.dispose(), [material]);
  if (tool === "growsearch") return <group position={[0, .015, .25]}>
    <mesh material={material}><torusGeometry args={[.112, .018, 10, 40]} /></mesh>
    <mesh material={material} position={[.108, -.108, 0]} rotation={[0, 0, .78]}><capsuleGeometry args={[.018, .11, 4, 8]} /></mesh>
  </group>;
  if (tool === "voice") return <group position={[0, 0, .25]}>{[.09, .19, .29, .17, .08].map((height, i) => <mesh key={i} position={[(i - 2) * .058, 0, 0]} material={material}><capsuleGeometry args={[.014, height, 4, 8]} /></mesh>)}</group>;
  return <group position={[0, .025, .25]}>
    <RoundedBox args={[.28, .21, .025]} radius={.045} smoothness={3} material={material} />
    <RoundedBox args={[.225, .155, .03]} position={[0, 0, .008]} radius={.028} smoothness={3}><meshBasicMaterial color="#e0daff" /></RoundedBox>
    <mesh position={[-.075, -.116, 0]} rotation={[0, 0, -.2]} material={material}><coneGeometry args={[.044, .08, 3]} /></mesh>
  </group>;
}

function Cube({ index, active, progress, onSelect }: { index: number; active: boolean; progress: { current: number }; onSelect?: PrismBenchProps["onSelect"] }) {
  const { gl } = useThree();
  const root = useRef<Group>(null);
  const body = useRef<Group>(null);
  const [hover, setHover] = useState(false);
  useCursor(hover && !!onSelect, "pointer", "auto", gl.domElement);
  const motion = useRef({ t: 0, y: 2, velocity: 0 });
  const starts = [[-1.8, 2.3, .15], [.65, 2.25, -.3], [1.55, 1.8, .2]];
  useFrame((_, delta) => {
    if (!active || !root.current || !body.current) return;
    const dt = Math.min(delta, .033); const m = motion.current; m.t += dt;
    const p = progress.current; const start = starts[index];
    const targetY = MathUtils.lerp(start[1] + Math.sin(m.t * .8 + index * 2) * .055, .44, p);
    m.velocity += ((targetY - m.y) * 120 - m.velocity * 18) * dt; m.y += m.velocity * dt;
    root.current.position.set(MathUtils.lerp(start[0], (index - 1) * .72, p), m.y, MathUtils.lerp(start[2], 1.13, p));
    body.current.rotation.x = MathUtils.damp(body.current.rotation.x, hover ? .08 : .13 + Math.sin(m.t * .23 + index) * .12 * (1 - p), 6, dt);
    body.current.rotation.y = MathUtils.damp(body.current.rotation.y, hover ? .17 : -.25 + index * .23 + Math.sin(m.t * .18 + index) * .18 * (1 - p), 6, dt);
    body.current.rotation.z = MathUtils.damp(body.current.rotation.z, hover ? 0 : (index === 1 ? .14 : -.12) * (1 - p), 6, dt);
    body.current.scale.setScalar(MathUtils.damp(body.current.scale.x, hover ? 1.08 : 1, 7, dt));
  });
  const tool = TOOLS[index];
  return <group ref={root}>
    <group ref={body} onPointerOver={e => { e.stopPropagation(); setHover(true); }} onPointerOut={() => setHover(false)} onClick={e => { e.stopPropagation(); onSelect?.(tool.id); }}>
      <Icon tool={tool.id} />
      <RoundedBox args={[.56, .56, .56]} radius={.095} smoothness={3}>
        <meshPhysicalMaterial transmission={1} thickness={.38} roughness={index === 0 ? .025 : .09} ior={1.46} color="#f6f3ff" clearcoat={1} envMapIntensity={1.7} attenuationColor="#c5baff" attenuationDistance={2} />
      </RoundedBox>
    </group>
    {hover && <Html position={[index === 0 ? .45 : 0, index === 2 ? 1.1 : .7, 0]} center zIndexRange={[5, 2]} style={{ pointerEvents: "none" }}><div aria-hidden="true" className={`${styles.label} ${styles.tooltip} ${styles.cubeTooltip}`}>{tool.label}</div></Html>}
    {index === 0 && !hover && <Html position={[.21, .39, 0]} center zIndexRange={[5, 2]} style={{ pointerEvents: "none" }}><span aria-hidden="true" className={styles.live}>LIVE</span></Html>}
  </group>;
}

function Bench(props: Props) {
  const { active, tier, mode, counts, emptySearches, scrollProgress, onReady, onFailure } = props;
  const { camera, gl, size } = useThree();
  const bench = useRef<Group>(null);
  const dish = useRef<Mesh>(null);
  const motion = useRef({ t: 0, progress: 0, pointerX: 0, pointerY: 0, frames: 0, ready: false });
  const progress = useRef(0);
  const fills = funnelFills(props);
  const dishGeometry = useMemo(() => new LatheGeometry([
    new Vector2(0, -.04), new Vector2(1.52, -.04), new Vector2(1.65, -.015),
    new Vector2(1.69, .025), new Vector2(1.68, .055), new Vector2(1.65, .065),
    new Vector2(1.52, .025), new Vector2(0, .025),
  ], 96), []);
  useEffect(() => () => dishGeometry.dispose(), [dishGeometry]);
  useEffect(() => {
    const canvas = gl.domElement;
    const loss = (event: Event) => { event.preventDefault(); onFailure(); };
    canvas.addEventListener("webglcontextlost", loss);
    return () => canvas.removeEventListener("webglcontextlost", loss);
  }, [gl, onFailure]);
  useFrame((state, delta) => {
    if (!active) return;
    const m = motion.current; const dt = Math.min(delta, .05); m.t += dt; m.frames++;
    m.progress = MathUtils.damp(m.progress, clamp(scrollProgress?.current ?? 0), 6, dt); progress.current = m.progress;
    m.pointerX = MathUtils.damp(m.pointerX, state.pointer.x, 6, dt);
    m.pointerY = MathUtils.damp(m.pointerY, state.pointer.y, 6, dt);
    camera.position.set(1.1 + m.pointerX * .28, 2.65 + m.pointerY * .16, 7.5);
    camera.lookAt(0, 1.05, 0);
    // Preserve the composition in narrower integration wrappers.
    camera.zoom = .94 * Math.min(1, size.width / size.height / .98); camera.updateProjectionMatrix();
    if (bench.current) bench.current.rotation.x = -m.progress * .14;
    if (dish.current) dish.current.rotation.y = m.t * .03;
    const host = gl.domElement.closest<HTMLElement>("[data-prism-bench]");
    if (host) { host.dataset.frames = String(m.frames); host.dataset.progress = m.progress.toFixed(3); if (m.frames % 30 === 0) { host.dataset.triangles = String(gl.info.render.triangles); host.dataset.drawCalls = String(gl.info.render.calls); } }
    if (!m.ready && m.frames > 2) { m.ready = true; requestAnimationFrame(onReady); }
  });
  return <>
    <Studio />
    <group ref={bench}>
      <mesh ref={dish} geometry={dishGeometry} position={[0, .055, .1]} scale={[1.12, 1, .85]}>
        <MeshTransmissionMaterial backside samples={tier === "full" ? 6 : 4} resolution={tier === "full" ? 1024 : 512} transmission={1} thickness={.22} backsideThickness={.08} ior={1.5} roughness={.025} chromaticAberration={.02} color="#fff" />
      </mesh>
      <mesh position={[0, .105, .1]} rotation={[Math.PI / 2, 0, 0]} scale={[1.12, .85, 1]}>
        <torusGeometry args={[1.65, .027, 12, 96]} /><meshPhysicalMaterial color="#fff" transmission={.95} roughness={.04} thickness={.12} envMapIntensity={1.8} />
      </mesh>
      {fills.map((fill, index) => <Vessel key={index} index={index} fill={fill} count={mode === "analytics" ? counts?.[index] ?? 0 : undefined} active={active} progress={progress} />)}
      {mode === "analytics" && <Vessel index={4} empty fill={emptySearches ? .8 : 0} count={emptySearches ?? 0} active={active} progress={progress} />}
      {mode !== "analytics" && TOOLS.map((tool, i) => <Cube key={tool.id} index={i} active={active} progress={progress} onSelect={props.onSelect} />)}
    </group>
    <ContactShadows key={mode ?? "hero"} position={[0, -.025, 0]} scale={8} far={4} opacity={.3} blur={2.6} resolution={256} color="#594382" frames={1} />
  </>;
}

export default function Scene(props: Props) {
  return <Canvas dpr={props.tier === "full" ? [1, 1.5] : 1} frameloop={props.active ? "always" : "demand"} camera={{ position: [1.1, 2.65, 7.5], fov: 30, near: .1, far: 50 }} gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: ACESFilmicToneMapping }} onCreated={({ gl }) => { gl.setClearColor(new Color("#f3f2fa"), 0); gl.toneMappingExposure = 1.02; }}>
    <PerformanceMonitor onDecline={props.onDecline} bounds={() => [42, 58]}>
      <Bench {...props} />
    </PerformanceMonitor>
  </Canvas>;
}
