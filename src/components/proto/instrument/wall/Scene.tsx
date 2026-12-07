/* eslint-disable react-hooks/immutability -- Three's scene, materials and camera are imperative GPU objects, deliberately updated outside React's render cycle. */
import { useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import {
  Color, PMREMGenerator, Vector2, Vector3, type Group, type Mesh, type PerspectiveCamera,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { PRODUCTS } from "../../catalog";
import { buildAtlas } from "./atlas";
import { acceptEvent, createMotion, damp, frontIds, stepMotion } from "./motion";
import { createCards, type CardResources } from "./resources";
import ContactShadow from "./ContactShadow";
import type { WallProps } from "./types";
import styles from "./wall.module.css";

type SceneProps = WallProps & { active: boolean; onFrame: () => void; onFailure: () => void };

function Lighting({ bays }: { bays: boolean }) {
  const { gl, scene } = useThree();
  useEffect(() => {
    RectAreaLightUniformsLib.init();
    const room = new RoomEnvironment();
    const pmrem = new PMREMGenerator(gl);
    const environment = pmrem.fromScene(room, 0.04);
    scene.environment = environment.texture;
    scene.environmentIntensity = 0.3;
    room.dispose();
    pmrem.dispose();
    return () => { scene.environment = null; environment.dispose(); };
  }, [gl, scene]);
  return <>
    <ambientLight intensity={bays ? 0.3 : 0.22} color="#FFF8EE" />
    <rectAreaLight position={[-4, 5, 6]} width={6} height={6} intensity={7} color="#FFF2DC" onUpdate={(light) => light.lookAt(1, 0, -1)} />
    <directionalLight position={[6, 3, 4]} intensity={0.6} color="#CFE3FF" castShadow={!bays}
      shadow-mapSize={[2048, 2048]} shadow-bias={-0.0005} shadow-normalBias={0.015} shadow-radius={4}
      shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={7} shadow-camera-bottom={-7}
      shadow-camera-near={0.5} shadow-camera-far={25} />
  </>;
}

function Shelves({ bays }: { bays: boolean }) {
  const centers = bays ? [-3.44, 3.44] : [1.6];
  const rows = bays ? [1.5, 0, -1.5] : [3, 1.5, 0, -1.5, -3];
  return <>
    <mesh position={[bays ? 0 : 1.6, 0, -1.6]} receiveShadow={!bays}>
      <planeGeometry args={[bays ? 15 : 14, 9]} />
      <meshStandardMaterial color="#131417" roughness={1} />
    </mesh>
    {centers.flatMap((x) => rows.map((y) => (
      <mesh key={`${x}:${y}`} position={[x, y - 0.66, -1.04]} receiveShadow={!bays}>
        <boxGeometry args={[bays ? 5.05 : 11, 0.06, 1.3]} />
        <meshStandardMaterial color="#1A1C20" roughness={0.9} metalness={0.05} />
      </mesh>
    )))}
  </>;
}

export function ProductLabel({ id, inCart, onAdd }: Pick<WallProps, "inCart" | "onAdd"> & { id: string }) {
  const product = PRODUCTS.find((p) => p.id === id)!;
  const added = inCart?.includes(id) ?? false;
  return <>
    <div className={styles.name} title={`${product.name} · ${product.colour}`}>
      {product.name}
      {/* Several ranges come in more than one colour; say which this is. */}
      <span style={{ color: "#A7ABB3" }}>, {product.colour}</span>
    </div>
    <div className={styles.labelBottom}>
      <span className={styles.price}>${product.price.toFixed(2)}</span>
      <button type="button" className={styles.add} aria-label={added ? `${product.name} added` : `Add ${product.name}, ${product.colour}`}
        aria-disabled={added} onClick={(e) => { e.stopPropagation(); if (!added) onAdd?.(id); }}
        onPointerDown={(e) => e.stopPropagation()}>
        {added ? "Added ✓" : "Add"}
      </button>
    </div>
  </>;
}

export default function Scene(props: SceneProps) {
  const { variant, event, reducedMotion = false, active, inCart, onAdd, scrollProgress, onFrame, onFailure } = props;
  const bays = variant === "bays";
  const { gl, camera: rawCamera, size, raycaster, invalidate } = useThree();
  const camera = rawCamera as PerspectiveCamera;
  const [assets, setAssets] = useState<CardResources | null>(null);
  const [motion] = useState(() => createMotion(variant));
  const groups = useRef<Array<Group | null>>([]);
  const meshes = useRef<Array<Mesh | null>>([]);
  const labels = useRef<Array<HTMLDivElement | null>>([]);
  const ready = useRef(false);
  const readinessFrame = useRef(0);
  const hovered = useRef(-1);
  const pointer = useRef(new Vector2());
  const pointerInside = useRef(false);
  const lastRaycast = useRef(0);
  const aim = useRef(new Vector3(bays ? 0 : 1.4, bays ? 0 : 0.1, 0));
  const parallax = useRef(new Vector2());
  const cameraHeight = useRef(bays ? 0.3 : 0.4);
  const edgeColor = useRef(new Color("#EDE9E1"));
  const labelLeft = useRef(new Vector3());
  const labelRight = useRef(new Vector3());
  const front = frontIds(event);

  useEffect(() => {
    const abort = new AbortController();
    let owned: CardResources | null = null;
    void buildAtlas(gl.capabilities.getMaxAnisotropy(), abort.signal).then((texture) => {
      if (abort.signal.aborted || !texture) { texture?.dispose(); return; }
      owned = createCards(texture);
      setAssets(owned);
      invalidate();
    }).catch(() => { if (!abort.signal.aborted) onFailure(); });
    return () => { abort.abort(); owned?.dispose(); };
  }, [gl, invalidate, onFailure]);

  useEffect(() => { acceptEvent(motion, event); invalidate(); }, [motion, event, invalidate]);
  useEffect(() => () => { cancelAnimationFrame(readinessFrame.current); }, []);

  useEffect(() => {
    const canvas = gl.domElement;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const move = (e: PointerEvent) => {
      if (!active || e.pointerType === "touch" || !finePointer.matches) return;
      const rect = canvas.getBoundingClientRect();
      pointer.current.set((e.clientX - rect.left) / rect.width * 2 - 1, 1 - (e.clientY - rect.top) / rect.height * 2);
      pointerInside.current = true;
    };
    const leave = () => { pointerInside.current = false; pointer.current.set(0, 0); hovered.current = -1; canvas.style.cursor = ""; };
    const click = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      // Clicks get a fresh raycast, including touch clicks; only lifted cards add.
      const at = new Vector2((e.clientX - rect.left) / rect.width * 2 - 1, 1 - (e.clientY - rect.top) / rect.height * 2);
      raycaster.setFromCamera(at, camera);
      const candidates = meshes.current.filter((m): m is Mesh => !!m && m.visible);
      const hit = raycaster.intersectObjects(candidates, false)[0];
      if (!hit) return;
      const index = meshes.current.indexOf(hit.object as Mesh);
      const card = motion.cards[index];
      const id = PRODUCTS[index]?.id;
      if (id && card.rank >= 0 && card.current.z > 1.5 && !inCart?.includes(id)) onAdd?.(id);
    };
    canvas.addEventListener("pointermove", move, { passive: true });
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("click", click);
    return () => { canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerleave", leave); canvas.removeEventListener("click", click); leave(); };
  }, [active, camera, gl, inCart, motion, onAdd, raycaster]);

  useFrame((_, delta) => {
    if (!active || !assets) return;
    const dt = Math.min(delta, 0.05);
    stepMotion(motion, dt, variant, reducedMotion, hovered.current, pointer.current);
    const progress = bays ? 0 : Math.max(0, Math.min(1, Number.isFinite(scrollProgress?.current) ? scrollProgress!.current : 0));
    const px = reducedMotion ? 0 : pointer.current.x * 0.25;
    const py = reducedMotion ? 0 : pointer.current.y * 0.12;
    parallax.current.x = reducedMotion ? 0 : damp(parallax.current.x, px, 4, dt);
    parallax.current.y = reducedMotion ? 0 : damp(parallax.current.y, py, 4, dt);
    const x = (bays ? 0 : 0.8) + motion.pan + parallax.current.x;
    const y = bays ? 0.3 : 0.4 + progress * 1.1;
    const z = bays ? 8.5 : 10.2 - progress * 2.6;
    // The recovery pan already has its exact 600ms expo curve. Only pointer and
    // scroll inputs are damped; damping the pan again would stretch its duration.
    camera.position.x = x;
    cameraHeight.current = reducedMotion ? y : damp(cameraHeight.current, y, 6, dt);
    camera.position.y = cameraHeight.current + parallax.current.y;
    camera.position.z = reducedMotion ? z : damp(camera.position.z, z, 6, dt);
    aim.current.set((bays ? 0 : 1.4) + motion.pan, bays ? 0 : 0.1 - progress * 0.5, 0);
    camera.lookAt(aim.current);
    // Maintain fov=30 and the specified camera path. A lens shift/overscan keeps
    // the rightmost lifted card and its labels inside narrower section wrappers.
    const aspect = size.width / Math.max(1, size.height);
    const overscan = bays ? Math.max(1.5, 1.7 / aspect) : Math.max(1.45 + progress * 0.6, 1.8 / aspect);
    camera.zoom = 1 / overscan;
    camera.filmOffset = bays ? 0 : 2.5;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();

    motion.cards.forEach((card, index) => {
      const group = groups.current[index];
      const mesh = meshes.current[index];
      if (!group || !mesh) return;
      group.position.copy(card.current);
      mesh.rotation.set(card.rotation.x, card.rotation.y, card.rotation.z);
      mesh.scale.setScalar(card.scale);
      mesh.visible = card.visible && card.opacity > 0.005;
      const { face, edge } = assets.cards[index];
      face.color.setRGB(card.shade, card.shade, card.shade);
      edge.color.copy(edgeColor.current).multiplyScalar(card.shade);
      face.opacity = edge.opacity = card.opacity;
      face.depthWrite = edge.depthWrite = card.opacity > 0.95;
      const label = labels.current[index];
      if (label) {
        const showing = card.labelAlpha > 0.02 && card.rank >= 0;
        label.style.opacity = card.labelAlpha.toFixed(3);
        label.style.visibility = showing ? "visible" : "hidden";
        label.inert = !showing;
        // Crisp CSS pixels, but never wider than the gap between projected cards.
        labelLeft.current.set(card.current.x - 0.65, card.current.y - 0.79, card.current.z).project(camera);
        labelRight.current.set(card.current.x + 0.65, card.current.y - 0.79, card.current.z).project(camera);
        const spacing = (labelRight.current.x - labelLeft.current.x) * size.width / 2;
        label.style.width = `${Math.max(96, Math.min(164, spacing - 12))}px`;
      }
    });

    // No r3f pointer handlers: pointermove only saves coordinates. Raycasting is
    // bounded to 30Hz and does not set React state or block wheel/touch scrolling.
    if (pointerInside.current && motion.time - lastRaycast.current >= 1 / 30) {
      lastRaycast.current = motion.time;
      camera.updateMatrixWorld();
      raycaster.setFromCamera(pointer.current, camera);
      const candidates = meshes.current.filter((m): m is Mesh => !!m && m.visible);
      const hit = raycaster.intersectObjects(candidates, false)[0];
      hovered.current = hit ? meshes.current.indexOf(hit.object as Mesh) : -1;
      gl.domElement.style.cursor = hit ? "pointer" : "";
    }
    if (!ready.current) {
      ready.current = true;
      // r3f renders after this callback; the next RAF runs after that first draw.
      readinessFrame.current = requestAnimationFrame(onFrame);
    }
    const wrapper = gl.domElement.closest("[data-product-wall]") as HTMLElement | null;
    if (wrapper) {
      wrapper.dataset.phase = motion.kind === "recover" ? (motion.time - motion.started < 0.5 ? "dim" : motion.time - motion.started < 1.25 ? "pan" : "lift") : motion.kind;
      wrapper.dataset.pan = motion.pan.toFixed(2);
    }
  }, -2);

  return <>
    <Lighting bays={bays} />
    <Shelves bays={bays} />
    {assets && PRODUCTS.map((product, index) => (
      <group key={product.id} ref={(node) => { groups.current[index] = node; }}>
        <mesh ref={(node) => { meshes.current[index] = node; }} geometry={assets.cards[index].geometry}
          material={assets.cards[index].materials} castShadow={!bays} receiveShadow={!bays} dispose={null} />
        {front.includes(product.id) && <Html position={[0, -0.79, 0]} zIndexRange={[3, 1]} pointerEvents="none" style={{ pointerEvents: "none" }}>
          <div className={styles.label} data-wall-label={product.id} ref={(node) => { labels.current[index] = node; }}>
            <ProductLabel id={product.id} inCart={inCart} onAdd={onAdd} />
          </div>
        </Html>}
      </group>
    ))}
    {!bays && assets && <ContactShadow motion={motion} active={active} />}
  </>;
}
