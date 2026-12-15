"use client";
/* eslint-disable react-hooks/immutability -- Animation updates Three.js objects outside React render. */
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree, type ThreeElements } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { CanvasTexture, Color, MathUtils, type Texture, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping, Quaternion, SRGBColorSpace, Vector3, type BufferGeometry, type Group, type Mesh, type PerspectiveCamera } from "three";
import { drawFace, FACE_HALF, FACE_SIZE, type Expression } from "./face";
import { armShade, armShape, BODY, bandGeometry, bodyShade, bodyShape, boomCurve, boomGeometry, cupShape, footShade, footShape, frontPatch, hemStitch, micShape, notchGeometry, notchStitch, puff, roofShade, roofShape, seamLoop, thumbShape } from "./geometry";
import { fabricTextures, furTexture, shadowTexture, stitchTexture } from "./textures";
import type { MascotAction } from "./types";

export type PlushCanvasProps = {
  expression: Expression;
  action: MascotAction;
  actionKey: number;
  lookAtPointer: boolean;
  turn: number;
  /** False while off screen or in a hidden tab: nothing is drawn. */
  active: boolean;
  /** Small screens: a lighter mesh and shadow map. */
  light: boolean;
  onReady: () => void;
  onFailure: () => void;
  onActionEnd?: (action: MascotAction) => void;
};

const WHITE = "#ffffff", CHARCOAL = "#18202A", ORANGE = "#FD571E";
const FPS = 60;
/* What the camera must keep in frame: the toy, plus room to hop and wave. */
const FRAME = { width: 3.55, height: 3.95, centreY: 1.68 };
const WAVE_SECONDS = 2.3, HOP_SECONDS = 0.95;
const ARM_REST = -1.22;
/* How far the pile stands off the cloth. Felt (face, notches) and seams sit on top of it. */
const PILE = 0.034;

function scaleUv(geo: BufferGeometry, u: number, v: number) {
  const uv = geo.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * u, uv.getY(i) * v);
  return geo;
}

function buildParts(light: boolean) {
  const boom = boomCurve();
  const micAt = boom.getPoint(1), micDir = boom.getTangent(1);
  return {
    body: puff(bodyShape, light ? [22, 22, 22] : [30, 30, 30], 5.5, bodyShade),
    roof: puff(roofShape, light ? [52, 22, 28] : [76, 30, 40], 6.4, roofShade),
    notches: [notchGeometry(-1, PILE * 1.18), notchGeometry(1, PILE * 1.18)],
    notchStitches: [notchStitch(-1, PILE * 1.55), notchStitch(1, PILE * 1.55)],
    hemStitch: hemStitch(PILE * 1.9),
    face: frontPatch(bodyShape, FACE_HALF / BODY.hx, FACE_HALF / BODY.hy, 24, PILE * 1.2),
    feet: [puff(footShape(-1), [14, 10, 14], 2.2, footShade), puff(footShape(1), [14, 10, 14], 2.2, footShade)],
    arm: puff(armShape, [16, 12, 12], 1.7, armShade),
    thumb: puff(thumbShape, [8, 8, 8], 0.5),
    cup: puff(cupShape, [14, 20, 18], 2.4),
    mic: puff(micShape, [10, 8, 8], 0.5),
    micPosition: micAt.add(micDir.clone().multiplyScalar(0.07)),
    micQuaternion: new Quaternion().setFromUnitVectors(new Vector3(1, 0, 0), micDir),
    band: scaleUv(bandGeometry(), 14, 1.6),
    boom: scaleUv(boomGeometry(), 4, 0.4),
    seams: [
      seamLoop(bodyShape, "z+", 0.87, 0.9, 0.009, 7, PILE * 0.85),
      seamLoop(bodyShape, "z-", 0.87, 0.9, 0.009, 7, PILE * 0.85),
      seamLoop(roofShape, "y+", 0.84, 0.82, 0.009, 7, PILE * 0.7),
      seamLoop(footShape(-1), "y-", 0.9, 0.9, 0.009, 2.4),
      seamLoop(footShape(1), "y-", 0.9, 0.9, 0.009, 2.4),
    ],
    cupSeam: seamLoop(cupShape, "x+", 0.78, 0.84, 0.011, 3.2, PILE * 0.6),
  };
}
type Parts = ReturnType<typeof buildParts>;
function disposeParts(p: Parts) {
  for (const g of [p.body, p.roof, ...p.notches, ...p.notchStitches, p.hemStitch, p.face, ...p.feet, p.arm, p.thumb, p.cup, p.mic, p.band, p.boom, ...p.seams, p.cupSeam]) g.dispose();
}

/** The plush look: the cloth itself plus a few thin shells stood off it, each
    cut into specks by the fur texture, fewer toward the tips. Together they
    read as a short pile with a soft, fuzzy outline. Layer 0 is the cloth. */
function pile(base: MeshPhysicalMaterial, fur: Texture, layers: number, length: number, density: number, rim: string) {
  return Array.from({ length: layers + 1 }, (_, i) => {
    const f = i / layers;
    const material = base.clone();
    const uniforms = { uShell: { value: length * f }, uCut: { value: i === 0 ? -1 : 0.2 + 0.62 * f }, uTone: { value: 0.9 + 0.1 * f }, uFur: { value: fur }, uDensity: { value: density }, uRim: { value: new Color(rim) } };
    material.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float uShell;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed += normalize(objectNormal) * uShell;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float uCut;\nuniform float uTone;\nuniform float uDensity;\nuniform vec3 uRim;\nuniform sampler2D uFur;")
        .replace("#include <map_fragment>", "#include <map_fragment>\nif (texture2D(uFur, vMapUv * uDensity).r < uCut) discard;\ndiffuseColor.rgb *= uTone;")
        // Fuzz: strands seen edge-on catch the light, so outlines glow softly.
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += uRim * pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.4);");
    };
    material.customProgramCacheKey = () => "plush-pile";
    return material;
  });
}
/** One furry part: the cloth casts the shadow, the shells only receive. */
function Fur({ geometry, coat, ...props }: { geometry: BufferGeometry; coat: MeshPhysicalMaterial[] } & Omit<ThreeElements["mesh"], "geometry" | "material">) {
  return <>{coat.map((material, i) => <mesh key={i} {...props} geometry={geometry} material={material} castShadow={i === 0} receiveShadow />)}</>;
}

/** Keeps the whole toy in frame whatever shape the box is. */
function Framing() {
  const camera = useThree(s => s.camera) as PerspectiveCamera;
  const size = useThree(s => s.size);
  const invalidate = useThree(s => s.invalidate);
  useLayoutEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const tan = Math.tan(MathUtils.degToRad(camera.fov / 2));
    const distance = Math.max(FRAME.height, FRAME.width / aspect) / (2 * tan);
    const lift = 0.09; // the camera sits a little above eye level, like the kit's shots
    camera.position.set(0, FRAME.centreY + distance * lift, distance);
    camera.lookAt(0, FRAME.centreY, 0);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size, invalidate]);
  return null;
}

function Scene({ expression, action, actionKey, lookAtPointer, turn, active, light, onReady, onFailure, onActionEnd }: PlushCanvasProps) {
  const { gl, advance } = useThree();
  const parts = useMemo(() => buildParts(light), [light]);
  useEffect(() => () => disposeParts(parts), [parts]);

  const textures = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = FACE_SIZE;
    const face = new CanvasTexture(canvas);
    face.colorSpace = SRGBColorSpace;
    face.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    return { ...fabricTextures(gl.capabilities.getMaxAnisotropy()), fur: furTexture(), stitch: stitchTexture(), shadow: shadowTexture(), face, faceCtx: canvas.getContext("2d")! };
  }, [gl]);
  const materials = useMemo(() => {
    const { bump, tint, fur, stitch, face, shadow } = textures;
    const plush = { roughness: 0.95, metalness: 0, sheen: 1, sheenRoughness: 0.62, map: tint, bumpMap: bump, vertexColors: true } as const;
    const white = new MeshPhysicalMaterial({ ...plush, color: WHITE, sheenColor: "#ffffff", bumpScale: 2.4 });
    const charcoal = new MeshPhysicalMaterial({ ...plush, color: CHARCOAL, sheenColor: "#c9c9c9", sheenRoughness: 0.75, bumpScale: 2.6 });
    const layers = light ? 4 : 6;
    return {
      white: pile(white, fur, layers, PILE, 0.6, "#0b0a09"),
      charcoal: pile(charcoal, fur, layers, PILE * 0.85, 0.6, "#232324"),
      bases: [white, charcoal],
      // Felt is flat: unlit, so it stays the brand orange in any light.
      felt: new MeshBasicMaterial({ color: ORANGE, map: tint, toneMapped: false, vertexColors: true }),
      feltStitch: new MeshBasicMaterial({ color: "#d9470f", alphaMap: stitch, alphaTest: 0.5, toneMapped: false }),
      // Thread: the fabric's own colour, a shade darker, sewn in dashes.
      seam: new MeshStandardMaterial({ color: "#d3c9be", roughness: 1, alphaMap: stitch, alphaTest: 0.5 }),
      cupSeam: new MeshStandardMaterial({ color: "#30353c", roughness: 1, alphaMap: stitch, alphaTest: 0.5 }),
      face: new MeshPhysicalMaterial({ map: face, transparent: true, depthWrite: false, roughness: 1, sheen: 0.7, sheenRoughness: 0.6, sheenColor: "#6f7b8a", polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
      shadow: new MeshBasicMaterial({ map: shadow, color: "#3a1208", transparent: true, depthWrite: false, opacity: 0.4, toneMapped: false }),
    };
  }, [textures, light]);
  useEffect(() => () => { Object.values(materials).flat().forEach(m => m.dispose()); }, [materials]);
  useEffect(() => () => { textures.bump.dispose(); textures.tint.dispose(); textures.fur.dispose(); textures.stitch.dispose(); textures.shadow.dispose(); textures.face.dispose(); }, [textures]);

  useLayoutEffect(() => { gl.toneMapping = NeutralToneMapping; gl.toneMappingExposure = 1.1; gl.outputColorSpace = SRGBColorSpace; }, [gl]);
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event: Event) => { event.preventDefault(); onFailure(); };
    canvas.addEventListener("webglcontextlost", lost);
    return () => canvas.removeEventListener("webglcontextlost", lost);
  }, [gl, onFailure]);

  /* The canvas never draws on its own (frameloop "never"). This ticker draws
     it, at most 60 times a second, and only while the toy is on screen. */
  useEffect(() => {
    if (!active) return;
    let raf = 0, last = -Infinity;
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      if (t - last >= 1000 / FPS - 3) { last = t; advance(t / 1000); }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, advance]);

  /* Where the pointer is, measured from the middle of the canvas: -1..1. */
  const pointer = useRef({ x: 0, y: 0, clientX: 0, clientY: 0, pending: false });
  useEffect(() => {
    const p = pointer.current;
    const leave = () => { p.x = p.y = 0; p.pending = false; };
    if (!active || !lookAtPointer) { leave(); return; }
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      p.clientX = e.clientX;
      p.clientY = e.clientY;
      p.pending = true;
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => { window.removeEventListener("pointermove", move); document.documentElement.removeEventListener("pointerleave", leave); };
  }, [active, lookAtPointer]);

  const waveShoulder = useRef<Group>(null);
  const root = useRef<Group>(null), head = useRef<Group>(null), waveArm = useRef<Group>(null), otherArm = useRef<Group>(null), shadow = useRef<Mesh>(null);
  const state = useRef({
    time: 0, blinkAt: 1.8, blinks: 1, gesture: null as "wave" | "hop" | null, gestureTime: 0, pop: 0,
    yaw: 0, pitch: 0, faceKey: "", shown: "" as Expression | "", ready: false, readyFrame: 0, started: false,
  });
  useEffect(() => {
    const s = state.current;
    if (action === "wave" || action === "hop") { s.gesture = action; s.gestureTime = 0; }
    else s.gesture = null;
  }, [action, actionKey]);
  useEffect(() => () => cancelAnimationFrame(state.current.readyFrame), []);

  useFrame((_, delta) => {
    const s = state.current;
    const dt = Math.min(delta, 0.05);
    s.time += dt;
    const t = s.time;

    /* Face: which one, eyes open or shut, mouth open or shut. */
    const shown: Expression = action === "talk" ? "talk" : expression;
    if (shown !== s.shown) { if (s.shown) s.pop = 1; s.shown = shown; }
    let blink = 0;
    if (t > s.blinkAt) {
      const b = (t - s.blinkAt) / 0.15;
      blink = b < 0.5 ? b * 2 : 2 - b * 2;
      if (b >= 1) {
        blink = 0; s.blinks--;
        if (s.blinks > 0) s.blinkAt = t + 0.09;
        else { s.blinkAt = t + 2.4 + Math.random() * 3; s.blinks = Math.random() < 0.22 ? 2 : 1; }
      }
    }
    let mouth = 0;
    if (shown === "talk") {
      const pause = Math.sin(t * 1.9 + 0.6) > 0.86;
      mouth = pause ? 0 : Math.abs(Math.sin(t * 9.4)) * (0.62 + 0.38 * Math.sin(t * 3.3 + 1));
    }
    const faceKey = `${shown}|${Math.round(blink * 4)}|${Math.round(mouth * 7)}`;
    if (faceKey !== s.faceKey) {
      s.faceKey = faceKey;
      drawFace(textures.faceCtx, shown, Math.round(blink * 4) / 4, Math.round(mouth * 7) / 7);
      textures.face.needsUpdate = true;
    }

    /* Gestures. */
    let hopY = 0, squash = 0, armLift = 0, armSwing = 0, armsUp = 0, lean = 0;
    if (s.gesture) {
      s.gestureTime += dt;
      const g = s.gestureTime;
      if (s.gesture === "wave") {
        const up = MathUtils.smoothstep(g, 0, 0.32) * (1 - MathUtils.smoothstep(g, WAVE_SECONDS - 0.4, WAVE_SECONDS));
        armLift = up;
        armSwing = up * Math.sin((g - 0.25) * 12.5);
        lean = up * 0.045;
        if (g >= WAVE_SECONDS) { s.gesture = null; onActionEnd?.("wave"); }
      } else {
        const crouch = 0.2, air = 0.48;
        if (g < crouch) squash = Math.sin((g / crouch) * Math.PI * 0.5) * 0.13;
        else if (g < crouch + air) {
          const u = (g - crouch) / air;
          hopY = 0.42 * 4 * u * (1 - u);
          squash = -0.07 * Math.sin(u * Math.PI);
          armsUp = Math.sin(u * Math.PI);
        } else {
          const u = (g - crouch - air) / (HOP_SECONDS - crouch - air);
          squash = 0.12 * Math.cos(u * Math.PI * 2.5) * (1 - u) ** 2;
        }
        if (g >= HOP_SECONDS) { s.gesture = null; onActionEnd?.("hop"); }
      }
    }

    /* Idle life: breathing, a slow sway, and a little bounce when the face changes. */
    s.pop = MathUtils.damp(s.pop, 0, 7, dt);
    const breathe = Math.sin(t * 1.9) * 0.009;
    const pop = Math.sin(s.pop * Math.PI) * 0.05;
    const sy = 1 + breathe - squash + pop, sxz = 1 - breathe * 0.6 + squash * 0.7 - pop * 0.5;
    // Sample the latest move once per drawn frame, even with high-polling mice.
    const p = pointer.current;
    if (p.pending) {
      const r = gl.domElement.getBoundingClientRect();
      p.x = MathUtils.clamp((p.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.5), -1, 1);
      p.y = MathUtils.clamp((p.clientY - (r.top + r.height * 0.45)) / (window.innerHeight * 0.5), -1, 1);
      p.pending = false;
    }
    s.yaw = MathUtils.damp(s.yaw, p.x, 4.5, dt);
    s.pitch = MathUtils.damp(s.pitch, p.y, 4.5, dt);
    const thinking = shown === "thinking" ? 1 : 0;
    if (root.current) {
      root.current.position.y = hopY;
      root.current.scale.set(sxz, sy, sxz);
      // While it waves it turns to face you, so the waving arm is in view.
      root.current.rotation.set(s.pitch * 0.11, turn * (1 - 0.75 * armLift) + s.yaw * 0.3, Math.sin(t * 0.9) * 0.012 + lean);
    }
    if (head.current) head.current.rotation.z = MathUtils.damp(head.current.rotation.z, thinking * -0.07, 6, dt);
    textures.face.offset.set(-s.yaw * 0.014, s.pitch * 0.012);
    if (waveArm.current) {
      // To wave, the shoulder rolls up and out, so the mitten ends up beside the roof.
      waveArm.current.rotation.z = ARM_REST + Math.sin(t * 1.9 + 0.6) * 0.035 + armLift * 2.5 + armSwing * 0.24 + armsUp * 1.2;
      waveArm.current.scale.x = 1 + armLift * 0.12;
      waveArm.current.rotation.y = armLift * -0.3;
    }
    if (waveShoulder.current) waveShoulder.current.position.set(-0.92 - armLift * 0.3, 0.86 + armLift * 0.24, 0.22 + armLift * 0.1);
    if (otherArm.current) otherArm.current.rotation.z = ARM_REST + Math.sin(t * 1.9 + 0.6) * 0.035 + armsUp * 1.2 + armLift * 0.15;
    if (shadow.current) {
      const k = 1 - hopY * 0.42;
      shadow.current.scale.set(k * (1 + squash * 0.5), k, 1);
      materials.shadow.opacity = 0.42 * (1 - hopY * 0.7);
    }

    if (!s.ready) { s.ready = true; s.readyFrame = requestAnimationFrame(onReady); }
  });

  return <>
    <Framing />
    <hemisphereLight args={["#ffffff", "#efe4dc", 1.15]} />
    <directionalLight position={[-3.2, 6.5, 5.5]} intensity={2.1} color="#fffdfa" castShadow
      shadow-mapSize={light ? [512, 512] : [1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.035} shadow-radius={7}>
      <orthographicCamera attach="shadow-camera" args={[-3.2, 3.2, 3.2, -3.2, 1, 22]} />
    </directionalLight>
    <directionalLight position={[4.5, 2.5, 3]} intensity={0.5} color="#fff1e4" />
    <directionalLight position={[1.5, 3.5, -5]} intensity={0.7} color="#ffffff" />
    <Environment frames={1} resolution={128} environmentIntensity={0.7}>
      <Lightformer form="rect" intensity={2.2} color="#fffaf3" position={[-3, 5, 4]} scale={[7, 5, 1]} target={[0, 1.5, 0]} />
      <Lightformer form="rect" intensity={1.1} color="#fff3e8" position={[5, 2, 2]} scale={[4, 6, 1]} target={[0, 1.5, 0]} />
      <Lightformer form="rect" intensity={1.4} color="#ffffff" position={[0, 4, -5]} scale={[8, 3, 1]} target={[0, 1.5, 0]} />
      <Lightformer form="rect" intensity={0.5} color="#f6e7d8" position={[0, -3, 0]} scale={[10, 10, 1]} target={[0, 1.5, 0]} />
    </Environment>

    <group ref={root}>
      <group ref={head}>
        <Fur geometry={parts.body} coat={materials.white} />
        <mesh geometry={parts.face} material={materials.face} receiveShadow renderOrder={2} />
        <Fur geometry={parts.roof} coat={materials.white} />
        {parts.notches.map((g, i) => <mesh key={i} geometry={g} material={materials.felt} />)}
        {parts.notchStitches.map((g, i) => <mesh key={i} geometry={g} material={materials.feltStitch} />)}
        <mesh geometry={parts.hemStitch} material={materials.seam} receiveShadow />
        {parts.seams.slice(0, 3).map((g, i) => <mesh key={i} geometry={g} material={materials.seam} receiveShadow />)}
        {/* Headset: band over the roof, one ear-cup on the mascot's left, mic boom to the mouth. */}
        <Fur geometry={parts.band} coat={materials.charcoal} />
        <Fur geometry={parts.cup} coat={materials.charcoal} />
        <mesh geometry={parts.cupSeam} material={materials.cupSeam} />
        <Fur geometry={parts.boom} coat={materials.charcoal.slice(0, 1)} />
        <Fur geometry={parts.mic} coat={materials.charcoal} position={parts.micPosition} quaternion={parts.micQuaternion} />
        {/* Mascot's right arm (viewer's left): the one that waves. */}
        <group ref={waveShoulder} position={[-0.92, 0.86, 0.22]} scale={[-1, 1, 1]}>
          <group ref={waveArm} rotation={[0, 0, ARM_REST]}>
            <Fur geometry={parts.arm} coat={materials.white} />
            <Fur geometry={parts.thumb} coat={materials.white} />
          </group>
        </group>
        <group position={[0.92, 0.86, 0.22]}>
          <group ref={otherArm} rotation={[0, 0, ARM_REST]}>
            <Fur geometry={parts.arm} coat={materials.white} />
            <Fur geometry={parts.thumb} coat={materials.white} />
          </group>
        </group>
      </group>
      {parts.feet.map((g, i) => <Fur key={i} geometry={g} coat={materials.white} />)}
      {parts.seams.slice(3).map((g, i) => <mesh key={i} geometry={g} material={materials.seam} />)}
    </group>
    <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0.05]} material={materials.shadow}>
      <planeGeometry args={[3.3, 2.1]} />
    </mesh>
  </>;
}

export default function PlushCanvas(props: PlushCanvasProps) {
  // Pointer tracking measures its own bounds. Only resize needs to reframe the camera.
  return <Canvas resize={{ scroll: false }} frameloop="never" shadows dpr={[1, props.light ? 2 : 1.75]}
    camera={{ fov: 24, near: 0.5, far: 60, position: [0, 2.4, 10] }}
    gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    style={{ pointerEvents: "none" }}
    onCreated={({ gl }) => { gl.setClearColor(0x000000, 0); gl.toneMapping = NeutralToneMapping; }}>
    <Scene {...props} />
  </Canvas>;
}
