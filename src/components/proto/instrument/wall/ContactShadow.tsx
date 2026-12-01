/* eslint-disable react-hooks/immutability -- The capture pass temporarily mutates Three's renderer and scene, restoring both before the main render. */
import { useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  Color, Mesh, MeshBasicMaterial, MeshDepthMaterial, OrthographicCamera, PlaneGeometry,
  ShaderMaterial, WebGLRenderTarget, type Group,
} from "three";
import { HorizontalBlurShader } from "three/examples/jsm/shaders/HorizontalBlurShader.js";
import { VerticalBlurShader } from "three/examples/jsm/shaders/VerticalBlurShader.js";
import type { WallMotion } from "./motion";

/**
 * The same depth/blur technique as drei ContactShadows, with explicit ownership
 * of render targets and a bounded capture rate. No full-screen post-processing.
 */
export default function ContactShadow({ motion, active }: { motion: WallMotion; active: boolean }) {
  const { gl, scene } = useThree();
  const group = useRef<Group>(null);
  const lastCapture = useRef(-1);
  const warmed = useRef(false);
  const [resources] = useState(() => {
    const target = new WebGLRenderTarget(1024, 1024);
    const blurred = new WebGLRenderTarget(1024, 1024);
    const plane = new PlaneGeometry(5.8, 2.7);
    const depth = new MeshDepthMaterial();
    depth.depthTest = depth.depthWrite = false;
    depth.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "vec4( vec3( 1.0 - fragCoordZ ), opacity )",
        "vec4( vec3( 0.0 ), ( 1.0 - fragCoordZ ) * 1.0 )",
      );
    };
    const horizontal = new ShaderMaterial(HorizontalBlurShader);
    const vertical = new ShaderMaterial(VerticalBlurShader);
    horizontal.depthTest = vertical.depthTest = false;
    const blurMesh = new Mesh(plane, horizontal);
    const camera = new OrthographicCamera(-2.9, 2.9, 1.35, -1.35, 0, 3);
    camera.rotation.x = -Math.PI / 2;
    blurMesh.rotation.x = -Math.PI / 2;
    const surface = new MeshBasicMaterial({ map: target.texture, transparent: true, opacity: 0.45, depthWrite: false });
    return { target, blurred, plane, depth, horizontal, vertical, blurMesh, camera, surface };
  });

  useEffect(() => () => {
    resources.target.dispose(); resources.blurred.dispose(); resources.plane.dispose();
    resources.depth.dispose(); resources.horizontal.dispose(); resources.vertical.dispose();
    resources.surface.dispose();
  }, [resources]);

  useFrame(() => {
    if (!group.current || !active) return;
    // Compile depth + blur programs before the first main frame/onReady, while
    // the integrator's poster is still covering the canvas. First search is warm.
    if (!motion.front.length && warmed.current) { group.current.visible = false; return; }
    const age = motion.time - motion.started;
    const rate = age < 2.5 ? 1 / 24 : 1 / 6;
    if (motion.time - lastCapture.current < rate) return;
    lastCapture.current = motion.time;
    const x = 3.5 + (motion.kind === "recover" ? motion.pan : 0);
    const y = motion.front.length > 3 ? -2.17 : -0.17;
    group.current.position.set(x, y, 2.4);
    const r = resources;
    r.camera.position.set(x, y, 2.4);
    // Look upward from the contact surface into the cards above it.
    r.camera.rotation.x = Math.PI / 2;
    r.camera.updateMatrixWorld();
    r.blurMesh.position.set(x, y + 0.01, 2.4);
    r.blurMesh.rotation.x = Math.PI / 2;
    const background = scene.background;
    const override = scene.overrideMaterial;
    const previousTarget = gl.getRenderTarget();
    const clear = gl.getClearColor(new Color());
    const alpha = gl.getClearAlpha();
    const shadowAuto = gl.shadowMap.autoUpdate;
    gl.shadowMap.autoUpdate = false;
    group.current.visible = false;
    scene.background = null;
    scene.overrideMaterial = r.depth;
    gl.setClearColor(0x000000, 0);
    gl.setRenderTarget(r.target);
    gl.clear();
    gl.render(scene, r.camera);
    r.horizontal.uniforms.tDiffuse.value = r.target.texture;
    r.horizontal.uniforms.h.value = 2.2 / 256;
    r.blurMesh.material = r.horizontal;
    gl.setRenderTarget(r.blurred);
    gl.clear();
    gl.render(r.blurMesh, r.camera);
    r.vertical.uniforms.tDiffuse.value = r.blurred.texture;
    r.vertical.uniforms.v.value = 2.2 / 256;
    r.blurMesh.material = r.vertical;
    gl.setRenderTarget(r.target);
    gl.clear();
    gl.render(r.blurMesh, r.camera);
    scene.background = background;
    scene.overrideMaterial = override;
    gl.setRenderTarget(previousTarget);
    gl.setClearColor(clear, alpha);
    gl.shadowMap.autoUpdate = shadowAuto;
    warmed.current = true;
    group.current.visible = motion.front.length > 0;
  }, -1);

  return (
    <group ref={group} visible={motion.front.length > 0}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} geometry={resources.plane} material={resources.surface} dispose={null} />
    </group>
  );
}
